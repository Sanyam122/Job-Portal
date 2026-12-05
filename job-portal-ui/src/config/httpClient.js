import axios from "axios";
import Cookies from "js-cookie";
import { API_BASE_URL } from "./api";

/**
 * Default API Accept Header
 * This value is used for the Accept header in all API requests
 * Follows the vendor-specific media type format: application/vnd.eazyapp+json;v=1.0
 * Developers can override this in individual requests if needed
 */
export const DEFAULT_ACCEPT_HEADER = "application/vnd.eazyapp+json;v=1.0";

/**
 * Retry configuration for transient errors
 */
const RETRY_CONFIG = {
  maxRetries: 3,
  baseDelay: 1000,
  maxDelay: 10000,
  retryStatuses: [500, 502, 503, 504],
  retryMethods: ['GET', 'HEAD', 'OPTIONS'],
};

/**
 * Check if a request should be retried
 */
const shouldRetry = (error, attempt) => {
  if (attempt >= RETRY_CONFIG.maxRetries) return false;
  
  if (!error.response) return RETRY_CONFIG.retryMethods.includes(error.config?.method?.toUpperCase());
  
  const status = error.response.status;
  const method = error.config?.method?.toUpperCase();
  
  return RETRY_CONFIG.retryStatuses.includes(status) && RETRY_CONFIG.retryMethods.includes(method);
};

/**
 * Calculate delay with exponential backoff and jitter
 */
const calculateDelay = (attempt) => {
  const delay = Math.min(
    RETRY_CONFIG.baseDelay * Math.pow(2, attempt),
    RETRY_CONFIG.maxDelay
  );
  const jitter = Math.random() * 0.3 * delay;
  return Math.floor(delay + jitter);
};

/**
 * Sleep utility
 */
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Create axios instance with default configuration
 */
const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Required for CSRF cookie handling
});

/**
 * Public endpoints that don't require authentication
 * These endpoints will not include the Authorization header
 */
const PUBLIC_ENDPOINTS = [
  "/api/auth/login/public",
  "/api/auth/register/public",
  "/api/companies/public",
  "/api/contacts/public",
  "/api/csrf-token/public",
];

/**
 * Check if the request URL is a public endpoint
 * Note: We need to check exact matches to avoid false positives
 * For example, /admin/contacts should not match /contacts
 */
const isPublicEndpoint = (url) => {
  return PUBLIC_ENDPOINTS.some((endpoint) => {
    // Check if URL exactly matches or starts with the endpoint followed by a slash or query param
    return (
      url === endpoint ||
      url.startsWith(endpoint + "/") ||
      url.startsWith(endpoint + "?")
    );
  });
};

/**
 * Request Interceptor
 * Automatically adds Accept header and handles CSRF token for non-safe HTTP methods
 */
httpClient.interceptors.request.use(
  async (config) => {
    config.headers.Accept = DEFAULT_ACCEPT_HEADER;

    if (!isPublicEndpoint(config.url)) {
      const token = localStorage.getItem("authToken");
      if (token) {
        config.headers["Authorization"] = `Bearer ${token}`;
      }
    }

    const safeMethods = ["GET", "HEAD", "OPTIONS"];
    if (!safeMethods.includes(config.method.toUpperCase())) {
      let csrfToken = Cookies.get("XSRF-TOKEN");

      if (!csrfToken) {
        try {
          await axios.get("/api/csrf-token/public", {
            withCredentials: true,
          });
          csrfToken = Cookies.get("XSRF-TOKEN");

          if (!csrfToken) {
            throw new Error("Failed to retrieve CSRF token from cookies");
          }
        } catch (error) {
          if (error.response && error.response.status === 404) {
            if (import.meta.env.DEV) console.warn("[CSRF Token] Endpoint not found (404), continuing without CSRF token");
          } else {
            if (import.meta.env.DEV) console.error("[CSRF Token Error]", error);
            return Promise.reject(error);
          }
        }
      }

      config.headers["X-XSRF-TOKEN"] = csrfToken;
    }

    if (import.meta.env.DEV) {
      console.log(`[HTTP Request] ${config.method.toUpperCase()} ${config.url}`, {
        headers: config.headers,
        data: config.data,
      });
    }

    return config;
  },
  (error) => {
    if (import.meta.env.DEV) console.error("[HTTP Request Error]", error);
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor - Retry Logic
 * Handles automatic retry with exponential backoff for transient 5xx errors
 */
httpClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    
    if (!config) return Promise.reject(error);
    
    const isAbortError = error.name === 'AbortError' || error.name === 'CancellationError' || (error.message && error.message.includes('canceled'));
    if (isAbortError) return Promise.reject(error);
    
    config._retryCount = config._retryCount || 0;
    
    if (shouldRetry(error, config._retryCount)) {
      config._retryCount++;
      const delay = calculateDelay(config._retryCount - 1);
      
      if (import.meta.env.DEV) {
        console.log(`[HTTP Retry] Attempt ${config._retryCount}/${RETRY_CONFIG.maxRetries} for ${config.method.toUpperCase()} ${config.url} after ${delay}ms`);
      }
      
      await sleep(delay);
      
      return httpClient(config);
    }
    
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * Handles response transformations and error handling
 */
httpClient.interceptors.response.use(
  (response) => {
    if (import.meta.env.DEV) {
      console.log(
        `[HTTP Response] ${response.config.method.toUpperCase()} ${
          response.config.url
        }`,
        {
          status: response.status,
          data: response.data,
        }
      );
    }

    return response;
  },
  (error) => {
    const isAbortError = error.name === 'AbortError' || error.name === 'CancellationError' || (error.message && error.message.includes('canceled'));
    
    if (import.meta.env.DEV) {
      if (error.response) {
        if (!isAbortError) {
          console.error("[HTTP Response Error]", {
            status: error.response.status,
            data: error.response.data,
            url: error.config.url,
          });
        }

        switch (error.response.status) {
          case 401: {
            const isLoginRequest = error.config.url.includes("/auth/login");
            const isOnLoginPage = window.location.pathname === "/login";

            if (!isLoginRequest && !isOnLoginPage) {
              localStorage.removeItem("authToken");
              localStorage.removeItem("jobPortalUser");
              window.location.href = "/login";
            } else {
              localStorage.removeItem("authToken");
              localStorage.removeItem("jobPortalUser");
            }
            break;
          }
          case 403:
            if (!isAbortError) console.error("Access forbidden");
            break;
          case 404:
            if (!isAbortError) console.error("Resource not found");
            break;
          case 500:
            if (!isAbortError) console.error("Internal server error");
            break;
          default:
            if (!isAbortError) console.error("An error occurred");
        }
      } else if (error.request) {
        if (!isAbortError) console.error("[HTTP No Response]", error.request);
      } else {
        if (!isAbortError) console.error("[HTTP Error]", error.message);
      }
    }

    return Promise.reject(error);
  }
);

/**
 * Helper function to make requests with custom API version
 *
 * @example
 * // Use default version (1.0)
 * const response = await httpClient.get('/companies');
 *
 * @example
 * // Use specific version (2.0)
 * const response = await httpClient.get('/companies', {
 *   headers: { 'Accept': 'application/vnd.eazyapp+json;v=2.0' }
 * });
 *
 * @example
 * // Use withApiVersion helper
 * const response = await withApiVersion('2.0').get('/companies');
 */
export const withApiVersion = (version) => {
  const acceptHeader = `application/vnd.eazyapp+json;v=${version}`;
  return {
    get: (url, config = {}) =>
      httpClient.get(url, {
        ...config,
        headers: { ...config.headers, Accept: acceptHeader },
      }),
    post: (url, data, config = {}) =>
      httpClient.post(url, data, {
        ...config,
        headers: { ...config.headers, Accept: acceptHeader },
      }),
    put: (url, data, config = {}) =>
      httpClient.put(url, data, {
        ...config,
        headers: { ...config.headers, Accept: acceptHeader },
      }),
    patch: (url, data, config = {}) =>
      httpClient.patch(url, data, {
        ...config,
        headers: { ...config.headers, Accept: acceptHeader },
      }),
    delete: (url, config = {}) =>
      httpClient.delete(url, {
        ...config,
        headers: { ...config.headers, Accept: acceptHeader },
      }),
  };
};

export default httpClient;
