import axios from "axios";
import Cookies from "js-cookie";
import { API_BASE_URL, getAcceptHeader, DEFAULT_API_VERSION } from "./api";

/**
 * Default API Accept Header
 * Vendor-specific media type used for version negotiation:
 * application/vnd.eazyapp+json;v=1.0
 */
export const DEFAULT_ACCEPT_HEADER = getAcceptHeader(DEFAULT_API_VERSION);

/**
 * Create axios instance with default configuration.
 *
 * FIX: the Accept header is now an instance DEFAULT instead of being forced in
 * the request interceptor. The interceptor used to overwrite Accept on every
 * request, which (a) made withApiVersion() useless because its Accept header
 * was always replaced, and (b) made it impossible for blob downloads
 * (profile picture / resume) to ask for image or PDF content.
 * Per-request headers now override this default as expected.
 */
const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  withCredentials: true, // Required for CSRF cookie handling
  headers: { Accept: DEFAULT_ACCEPT_HEADER },
});

/**
 * Public endpoints that don't require authentication
 * These must match the paths listed in the backend's PathsConfig.publicPaths bean
 * FIX: csrf-token and logging are public in api.js but were missing here, so a
 * stale auth token was attached to them and a 401 could bounce the user to /login.
 */
const PUBLIC_ENDPOINTS = [
  "/api/auth/login/public",
  "/api/auth/register/public",
  "/api/companies/public",
  "/api/contacts/public",
  "/api/csrf-token/public",
  "/api/logging/public",
];

/**
 * Check if the request URL is a public endpoint (exact match, or followed by
 * "/" or "?"), and guard against an undefined URL.
 */
const isPublicEndpoint = (url) => {
  if (!url) return false;
  return PUBLIC_ENDPOINTS.some(
    (endpoint) =>
      url === endpoint ||
      url.startsWith(endpoint + "/") ||
      url.startsWith(endpoint + "?")
  );
};

/**
 * FIX: the request log used to print the full Authorization token and the raw
 * FormData. Logging is now dev-only, the token is redacted, and FormData is
 * summarised (field names, file names and sizes).
 */
const IS_DEV = import.meta.env?.DEV;

const redactHeaders = (headers) => {
  const plain = headers?.toJSON ? headers.toJSON() : { ...headers };
  if (plain.Authorization) plain.Authorization = "Bearer ***";
  if (plain["X-XSRF-TOKEN"]) plain["X-XSRF-TOKEN"] = "***";
  return plain;
};

const describeData = (data) => {
  if (typeof FormData !== "undefined" && data instanceof FormData) {
    return Array.from(data.entries()).map(([key, value]) =>
      value instanceof File
        ? { [key]: `File(${value.name}, ${value.size} bytes, ${value.type})` }
        : { [key]: typeof value === "string" ? value.slice(0, 200) : value }
    );
  }
  return data;
};

/**
 * Request Interceptor
 * Adds the auth token and handles the CSRF token for non-safe HTTP methods
 */
httpClient.interceptors.request.use(
  async (config) => {
    // Fail fast and clearly if a call site passed an undefined/missing URL
    if (!config.url) {
      const err = new Error(
        "[HTTP Request] Missing request URL - check that the API_ENDPOINTS key used for this call exists in config/api.js"
      );
      console.error(err.message, { config });
      return Promise.reject(err);
    }

    // Add authentication token for non-public endpoints
    if (!isPublicEndpoint(config.url)) {
      const token = localStorage.getItem("authToken");
      if (token) {
        config.headers["Authorization"] = `Bearer ${token}`;
      }
    }

    // Handle CSRF token for non-safe HTTP methods
    const safeMethods = ["GET", "HEAD", "OPTIONS"];
    if (!safeMethods.includes((config.method || "get").toUpperCase())) {
      let csrfToken = Cookies.get("XSRF-TOKEN");

      // If CSRF token is not present in cookies, fetch it from the server
      if (!csrfToken) {
        try {
          await axios.get(`${API_BASE_URL}/api/csrf-token/public`, {
            withCredentials: true,
          });
          csrfToken = Cookies.get("XSRF-TOKEN");

          if (!csrfToken) {
            throw new Error("Failed to retrieve CSRF token from cookies");
          }
        } catch (error) {
          // Ignore 404 errors (endpoint might not be available) and continue
          if (error.response && error.response.status === 404) {
            console.warn("[CSRF Token] Endpoint not found (404), continuing without CSRF token");
          } else {
            console.error("[CSRF Token Error]", error);
            return Promise.reject(error);
          }
        }
      }

      // FIX: only set the header when a token exists (it used to be set to
      // undefined after the 404 fallback)
      if (csrfToken) {
        config.headers["X-XSRF-TOKEN"] = csrfToken;
      }
    }

    if (IS_DEV) {
      console.log(`[HTTP Request] ${config.method.toUpperCase()} ${config.url}`, {
        headers: redactHeaders(config.headers),
        data: describeData(config.data),
      });
    }

    return config;
  },
  (error) => {
    console.error("[HTTP Request Error]", error);
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * Handles response transformations and error handling
 */
httpClient.interceptors.response.use(
  (response) => {
    if (IS_DEV) {
      // FIX: don't dump binary bodies (profile picture / resume) into the console
      const isBlob = response.data instanceof Blob;
      console.log(
        `[HTTP Response] ${response.config.method.toUpperCase()} ${response.config.url}`,
        {
          status: response.status,
          data: isBlob ? `Blob(${response.data.type}, ${response.data.size} bytes)` : response.data,
        }
      );
    }

    return response;
  },
  (error) => {
    if (error.response) {
      console.error("[HTTP Response Error]", {
        status: error.response.status,
        data: error.response.data,
        url: error.config?.url,
      });

      switch (error.response.status) {
        case 401: {
          // Only redirect to login if this is NOT a login request
          // and we're NOT already on the login page
          const isLoginRequest = error.config?.url?.includes("/auth/login/public");
          const isOnLoginPage = window.location.pathname === "/login";

          localStorage.removeItem("authToken");
          localStorage.removeItem("jobPortalUser");

          if (!isLoginRequest && !isOnLoginPage) {
            window.location.href = "/login";
          }
          break;
        }
        case 403:
          console.error("Access forbidden");
          break;
        case 404:
          console.error("Resource not found");
          break;
        case 406:
          // Usually: the Accept header does not match the controller's "produces"
          console.error("Not acceptable - check the Accept header for this request");
          break;
        case 500:
          console.error("Internal server error");
          break;
        default:
          console.error("An error occurred");
      }
    } else if (error.request) {
      console.error("[HTTP No Response]", error.request);
    } else {
      console.error("[HTTP Error]", error.message);
    }

    return Promise.reject(error);
  }
);

/**
 * Helper to make requests with a custom API version.
 * Works now that the interceptor no longer overwrites Accept.
 *
 * @example
 * const response = await withApiVersion('2.0').get('/api/companies/public');
 */
export const withApiVersion = (version) => {
  const acceptHeader = getAcceptHeader(version);
  const withAccept = (config = {}) => ({
    ...config,
    headers: { ...config.headers, Accept: acceptHeader },
  });

  return {
    get: (url, config) => httpClient.get(url, withAccept(config)),
    post: (url, data, config) => httpClient.post(url, data, withAccept(config)),
    put: (url, data, config) => httpClient.put(url, data, withAccept(config)),
    patch: (url, data, config) => httpClient.patch(url, data, withAccept(config)),
    delete: (url, config) => httpClient.delete(url, withAccept(config)),
  };
};

export default httpClient;