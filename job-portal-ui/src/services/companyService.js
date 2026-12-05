import httpClient from "../config/httpClient";
import { API_ENDPOINTS } from "../config/api";

/**
 * Transform job data from backend to frontend structure
 */
const transformJob = (job) => {
  // Parse JSON strings for requirements and benefits
  let requirements = [];
  let benefits = [];

  try {
    requirements = job.requirements ? JSON.parse(job.requirements) : [];
  } catch {
    console.warn("Failed to parse requirements for job:", job.id);
  }

  try {
    benefits = job.benefits ? JSON.parse(job.benefits) : [];
  } catch {
    console.warn("Failed to parse benefits for job:", job.id);
  }

  return {
    id: job.id,
    title: job.title,
    company: job.companyName,
    companyLogo: job.companyLogo,
    companyId: job.companyId,
    location: job.location,
    workType: job.workType,
    jobType: job.jobType,
    category: job.category,
    experienceLevel: job.experienceLevel,
    salary: {
      min: parseFloat(job.salaryMin),
      max: parseFloat(job.salaryMax),
      currency: job.salaryCurrency,
      period: job.salaryPeriod,
    },
    description: job.description,
    requirements,
    benefits,
    postedDate: job.postedDate,
    applicationDeadline: job.applicationDeadline,
    applicationsCount: job.applicationsCount || 0,
    featured: job.featured || false,
    urgent: job.urgent || false,
    remote: job.remote || false,
    status: job.status,
  };
};

/**
 * Fetch all companies from the backend
 * Uses default API version (1.0) via Accept header in httpClient interceptor
 * Accept: application/vnd.eazyapp+json;v=1.0
 */
export const fetchCompanies = async (signal, params = {}) => {
  try {
    const response = await httpClient.get(API_ENDPOINTS.COMPANIES, { 
      signal,
      params: {
        page: params.page || 0,
        size: params.size || 100,
        sort: params.sort || 'name,asc',
        ...params
      }
    });
    const data = response.data;

    // Handle both paginated and non-paginated responses
    const companies = data.content || data;
    const pagination = data.content ? {
      totalElements: data.totalElements,
      totalPages: data.totalPages,
      currentPage: data.number,
      pageSize: data.size
    } : null;

    return {
      companies: companies.map((company) => ({
        id: company.id,
        name: company.name,
        logo: company.logo,
        industry: company.industry,
        size: company.size,
        rating: company.rating,
        locations: company.locations ? company.locations.split(",") : [],
        founded: company.founded,
        description: company.description,
        employees: company.employees,
        website: company.website,
        jobs: company.jobs ? company.jobs.map(transformJob) : [],
      })),
      pagination
    };
  } catch (error) {
    if (error.name === 'AbortError' || error.name === 'CancellationError') {
      throw error;
    }
    if (import.meta.env.DEV) console.error("Error fetching companies:", error);
    throw error;
  }
};

/**
 * Fetch all jobs from all companies
 */
export const fetchAllJobs = async (signal, params = {}) => {
  try {
    if (import.meta.env.DEV) console.log("[companyService] Fetching companies...");
    const result = await fetchCompanies(signal, params);
    const companies = result.companies;
    if (import.meta.env.DEV) console.log("[companyService] Fetched companies:", companies.length);
    if (import.meta.env.DEV) console.log("[companyService] Sample company:", companies[0]);
    if (import.meta.env.DEV && result.pagination) console.log("[companyService] Pagination info:", result.pagination);

    // Flatten all jobs from all companies into a single array
    const allJobs = companies.flatMap((company) => company.jobs || []);
    if (import.meta.env.DEV) console.log(
      "[companyService] Total jobs from all companies:",
      allJobs.length
    );

    return {
      jobs: allJobs,
      pagination: result.pagination
    };
  } catch (error) {
    if (error.name === 'AbortError' || error.name === 'CancellationError') {
      throw error;
    }
    if (import.meta.env.DEV) console.error("[companyService] Error fetching jobs:", error);
    throw error;
  }
};

/**
 * Fetch companies with pagination (for infinite scroll or page navigation)
 * @param {Object} params - Pagination parameters
 * @param {number} params.page - Page number (0-indexed)
 * @param {number} params.size - Page size
 * @param {string} params.sort - Sort field and direction (e.g., 'name,asc')
 * @param {AbortSignal} signal - Optional abort signal for cancellation
 * @returns {Promise<Object>} Object with companies array and pagination info
 */
export const fetchCompaniesPaginated = async (params = {}, signal) => {
  return fetchCompanies(signal, params);
};

/**
 * Fetch all jobs with pagination support
 * @param {Object} params - Pagination parameters
 * @param {number} params.page - Page number (0-indexed)
 * @param {number} params.size - Page size
 * @param {string} params.sort - Sort field and direction
 * @param {AbortSignal} signal - Optional abort signal for cancellation
 * @returns {Promise<Object>} Object with jobs array and pagination info
 */
export const fetchAllJobsPaginated = async (params = {}, signal) => {
  return fetchAllJobs(signal, params);
};

/**
 * Fetch a single company by ID
 * Uses default API version (1.0) via Accept header in httpClient interceptor
 * Accept: application/vnd.eazyapp+json;v=1.0
 */
export const fetchCompanyById = async (id) => {
  try {
    const response = await httpClient.get(API_ENDPOINTS.COMPANY_BY_ID(id));
    const company = response.data;

    // Transform the backend data to match frontend structure
    return {
      id: company.id,
      name: company.name,
      logo: company.logo,
      industry: company.industry,
      size: company.size,
      rating: company.rating,
      locations: company.locations ? company.locations.split(",") : [],
      founded: company.founded,
      description: company.description,
      employees: company.employees,
      website: company.website,
    };
  } catch (error) {
    console.error("Error fetching company:", error);
    throw error;
  }
};

/**
 * Fetch a company by name (for detail pages that use company name in URL)
 */
export const fetchCompanyByName = async (name) => {
  try {
    const companies = await fetchCompanies();
    const company = companies.find(
      (c) =>
        c.name.toLowerCase().replace(/[^a-z0-9]/g, "") ===
        name.toLowerCase().replace(/[^a-z0-9]/g, "")
    );
    return company || null;
  } catch (error) {
    console.error("Error fetching company by name:", error);
    throw error;
  }
};
