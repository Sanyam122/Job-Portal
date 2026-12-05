/**
 * API Configuration
 * Centralized configuration for all API endpoints
 */

// Base URL for the backend API
// Empty string because Vite proxy handles /api -> http://localhost:8080
// Using "/api" would result in double prefix: /api/api/endpoint
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "";

// API Version Configuration
// Default version sent in Accept header for all REST API calls
// Format: application/vnd.eazyapp+json;v=1.0
export const DEFAULT_API_VERSION = "1.0";

// Supported API versions
export const SUPPORTED_API_VERSIONS = ["1.0", "2.0", "3.0"];

// Helper to generate Accept header value for a specific version
export const getAcceptHeader = (version = DEFAULT_API_VERSION) =>
  `application/vnd.eazyapp+json;v=${version}`;

// API Endpoints
// All endpoints prefixed with /api to match Vite proxy configuration
export const API_ENDPOINTS = {
  // Company endpoints
  COMPANIES: "/api/companies/public",
  COMPANY_BY_ID: (id) => `/api/companies/${id}`,

  // Job endpoints (placeholder for future use)
  JOBS: "/api/jobs",
  JOB_BY_ID: (id) => `/api/jobs/${id}`,

  // Auth endpoints (placeholder for future use)
  LOGIN: "/api/auth/login/public",
  REGISTER: "/api/auth/register/public",
  LOGOUT: "/api/auth/logout",

  // User endpoints
  PROFILE: "/api/profile",
  UPDATE_PROFILE: "/api/profile",

  // Contact endpoints
  CONTACTS: "/api/contacts/public",
  CONTACT_BY_ID: (id) => `/api/contacts/${id}`,
  ADMIN_CONTACTS: "/api/admin/contacts",
  ADMIN_CONTACTS_SORT: "/api/admin/contacts/sort",
  ADMIN_CONTACTS_PAGE: "/api/admin/contacts/page",
  UPDATE_CONTACT_STATUS: (id) => `/api/admin/contacts/${id}/status`,

  // CSRF token endpoint
  CSRF_TOKEN: "/api/csrf-token/public",

  // Admin User Management endpoints
  SEARCH_USER_BY_EMAIL: "/api/admin/users/search",
  ELEVATE_TO_EMPLOYER: (userId) => `/api/admin/users/${userId}/elevate-to-employer`,
  ASSIGN_COMPANY_TO_EMPLOYER: (userId) => `/api/admin/users/${userId}/assign-company`,

  // Employer Job Management endpoints
  EMPLOYER_JOBS: "/api/employer/jobs",
  POST_JOB: "/api/employer/jobs",
  UPDATE_JOB_STATUS: (jobId) => `/api/employer/jobs/${jobId}/status`,

  // Saved Jobs endpoints
  SAVED_JOBS: "/api/saved-jobs",
  SAVED_JOB_IDS: "/api/saved-jobs/ids",
  SAVE_JOB: (jobId) => `/api/saved-jobs/${jobId}`,
  UNSAVE_JOB: (jobId) => `/api/saved-jobs/${jobId}`,
  CHECK_JOB_SAVED: (jobId) => `/api/saved-jobs/check/${jobId}`,

  // Job Application endpoints
  JOB_APPLICATIONS: "/api/job-applications",
  APPLY_JOB: "/api/job-applications",
  WITHDRAW_APPLICATION: (jobId) => `/api/job-applications/${jobId}`,
  MY_APPLICATIONS: "/api/job-applications/my-applications",
  APPLIED_JOB_IDS: "/api/job-applications/applied-job-ids",
  CHECK_APPLIED: (jobId) => `/api/job-applications/check/${jobId}`,
  APPLICATIONS_BY_JOB: (jobId) => `/api/job-applications/job/${jobId}`,
  COMPANY_APPLICATIONS: "/api/job-applications/company-applications",
  UPDATE_APPLICATION_STATUS: (applicationId) => `/api/job-applications/${applicationId}/status`,
};

// HTTP Headers
export const API_HEADERS = {
  "Content-Type": "application/json",
};

// Request timeout (in milliseconds)
export const API_TIMEOUT = 30000;

export default {
  API_BASE_URL,
  API_ENDPOINTS,
  API_HEADERS,
  API_TIMEOUT,
  DEFAULT_API_VERSION,
  SUPPORTED_API_VERSIONS,
};
