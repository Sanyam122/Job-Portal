// API CONFIGURATION

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

// API VERSIONING

export const DEFAULT_API_VERSION = "1.0";
export const SUPPORTED_API_VERSIONS = ["1.0", "2.0", "3.0"];

/**
 * Builds the vendor-specific Accept header used for API version negotiation.
 * @param {string} [version=DEFAULT_API_VERSION] - One of SUPPORTED_API_VERSIONS.
 * @returns {string} e.g. "application/vnd.eazyapp+json;v=1.0"
 */
export const getAcceptHeader = (version = DEFAULT_API_VERSION) =>
  `application/vnd.eazyapp+json;v=${version}`;


// API ENDPOINTS

export const API_ENDPOINTS = {

  // PUBLIC — no auth needed (verified against PathsConfig.publicPaths)

  // --- Authentication ---
  LOGIN: "/api/auth/login/public",
  REGISTER: "/api/auth/register/public",

  // --- Security / infrastructure ---
  CSRF_TOKEN: "/api/csrf-token/public", // Fetch before any state-changing request
  LOGGING: "/api/logging/public",       // Client-side error/log reporting

  // --- Public data ---
  COMPANIES: "/api/companies/public",       // Company listings for visitors
  CONTACTS_SUBMIT: "/api/contacts/public",  // Contact-us form submission


  // ADMIN — ADMIN role only (verified against PathsConfig.adminPaths)

  // --- Company management ---
  COMPANIES_ADMIN: "/api/companies/admin",
  COMPANY_BY_ID_ADMIN: (id) => `/api/companies/${id}/admin`,

  // --- Contact message management ---
  CONTACTS_ADMIN: "/api/contacts/admin",
  ADMIN_CONTACTS_SORT: "/api/contacts/sort/admin",  // Sorted listing
  ADMIN_CONTACTS_PAGE: "/api/contacts/page/admin",  // Paginated listing
  CONTACT_STATUS_ADMIN: (id) => `/api/contacts/${id}/status/admin`, // Update status

  // --- User / role management ---
  SEARCH_USER_BY_EMAIL: "/api/users/search/admin", // GET, query param: ?email=
  ELEVATE_TO_EMPLOYER: (userId) =>
    `/api/users/${userId}/role/employer/admin`,    // PATCH, promotes user to EMPLOYER
  ASSIGN_COMPANY_TO_EMPLOYER: (userId, companyId) =>
    `/api/users/${userId}/company/${companyId}/admin`, // PATCH, no body


  // EMPLOYER — EMPLOYER role only (verified against PathsConfig.employerPaths)

  EMPLOYER_JOBS: "/api/jobs/employer", // Create / list the employer's jobs
  JOB_STATUS_EMPLOYER: (jobId) =>
    `/api/jobs/${jobId}/status/employer`, // Open / close a job posting


  // JOBSEEKER — JOBSEEKER role only (verified against PathsConfig.jobseekerPaths)
  // NOTE: PathsConfig doesn't define HTTP methods. Check each controller.

  // --- Profile ---
  JOBSEEKER_PROFILE: "/api/users/profile/jobseeker",
  JOBSEEKER_PROFILE_PICTURE: "/api/users/profile/picture/jobseeker",
  JOBSEEKER_PROFILE_RESUME: "/api/users/profile/resume/jobseeker",

  // --- Saved jobs ---
  JOBSEEKER_SAVED_JOBS: "/api/users/saved-jobs/jobseeker",
  JOBSEEKER_SAVED_JOB: (jobId) => `/api/users/saved-jobs/${jobId}/jobseeker`,

  // --- Job applications ---
  JOBSEEKER_APPLICATIONS: "/api/users/job-applications/jobseeker",
  JOBSEEKER_APPLICATION: (jobId) =>
    `/api/users/job-applications/${jobId}/jobseeker`,


  // LEGACY ALIASES

  // --- Profile ---
  PROFILE: "/api/users/profile/jobseeker",
  UPDATE_PROFILE: "/api/users/profile/jobseeker",

  // --- Saved jobs ---
  SAVED_JOBS: "/api/users/saved-jobs/jobseeker",
  SAVE_JOB: (jobId) => `/api/users/saved-jobs/${jobId}/jobseeker`,
  UNSAVE_JOB: (jobId) => `/api/users/saved-jobs/${jobId}/jobseeker`,

  // --- Applications ---
  MY_APPLICATIONS: "/api/users/job-applications/jobseeker",
  WITHDRAW_APPLICATION: (jobId) =>
    `/api/users/job-applications/${jobId}/jobseeker`,


  // --- Saved jobs ---
  SAVED_JOB_IDS: "/api/saved-jobs/ids",
  CHECK_JOB_SAVED: (jobId) => `/api/saved-jobs/${jobId}/check`,
};