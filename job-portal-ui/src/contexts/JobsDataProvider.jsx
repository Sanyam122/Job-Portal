import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchAllJobs } from '../services/companyService';
import { JobsDataContext } from './JobsDataContext';

const CACHE_DURATION = 5 * 60 * 1000;
const FOCUS_DEBOUNCE_MS = 1000;

export const JobsDataProvider = ({ children }) => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const lastFetchTimeRef = useRef(null);
  const isFetchingRef = useRef(false);
  const abortControllerRef = useRef(null);
  const isMountedRef = useRef(false);
  const focusTimeoutRef = useRef(null);
  const hasInitialFocusFiredRef = useRef(false);

  const loadJobs = useCallback(async (force = false) => {
    if (isFetchingRef.current) {
      if (import.meta.env.DEV) console.log('[JobsDataContext] Fetch already in progress, skipping...');
      return;
    }

    const now = Date.now();
    const cacheValid = lastFetchTimeRef.current && (now - lastFetchTimeRef.current) < CACHE_DURATION;

    if (!force && cacheValid) {
      if (import.meta.env.DEV) console.log('[JobsDataContext] Using cached data, cache is still valid');
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      isFetchingRef.current = true;
      setLoading(true);
      if (import.meta.env.DEV) console.log('[JobsDataContext] Starting to fetch jobs...');
      const result = await fetchAllJobs(abortControllerRef.current.signal);
      const data = result.jobs || result;
      if (import.meta.env.DEV) console.log('[JobsDataContext] Fetched jobs:', data.length, 'jobs');
      if (import.meta.env.DEV) console.log('[JobsDataContext] Sample job:', data[0]);
      setJobs(data);
      lastFetchTimeRef.current = Date.now();
      setError(null);
    } catch (err) {
      if (err.name === 'AbortError' || err.name === 'CancellationError') {
        if (import.meta.env.DEV) console.log('[JobsDataContext] Fetch aborted (expected)');
        return;
      }
      if (import.meta.env.DEV) console.error('[JobsDataContext] Error loading jobs:', err);
      setError('Failed to load jobs. Please try again later.');
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
        isFetchingRef.current = false;
      }
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    loadJobs();
    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (focusTimeoutRef.current) {
        clearTimeout(focusTimeoutRef.current);
      }
    };
  }, [loadJobs]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!document.hidden && isMountedRef.current) {
        if (import.meta.env.DEV) console.log('[JobsDataContext] Auto-refreshing data...');
        loadJobs();
      }
    }, CACHE_DURATION);

    return () => clearInterval(interval);
  }, [loadJobs]);

  useEffect(() => {
    const handleFocus = () => {
      if (!isMountedRef.current) return;
      
      if (focusTimeoutRef.current) {
        clearTimeout(focusTimeoutRef.current);
      }

      focusTimeoutRef.current = setTimeout(() => {
        if (!isMountedRef.current) return;
        
        if (isFetchingRef.current) {
          if (import.meta.env.DEV) console.log('[JobsDataContext] Window focused but fetch in progress, skipping...');
          return;
        }

        if (!hasInitialFocusFiredRef.current) {
          hasInitialFocusFiredRef.current = true;
          const now = Date.now();
          const cacheValid = lastFetchTimeRef.current && (now - lastFetchTimeRef.current) < CACHE_DURATION;
          if (cacheValid) {
            if (import.meta.env.DEV) console.log('[JobsDataContext] Initial focus - cache valid, skipping refetch');
            return;
          }
        }

        if (import.meta.env.DEV) console.log('[JobsDataContext] Window focused, checking cache...');
        loadJobs();
      }, FOCUS_DEBOUNCE_MS);
    };

    window.addEventListener('focus', handleFocus);
    return () => {
      window.removeEventListener('focus', handleFocus);
      if (focusTimeoutRef.current) {
        clearTimeout(focusTimeoutRef.current);
      }
    };
  }, [loadJobs]);

  const getJobById = (id) => {
    return jobs.find(job => job.id === parseInt(id)) || null;
  };

  const getJobsByCompany = (companyId) => {
    return jobs.filter(job => job.companyId === companyId);
  };

  const getJobsByCategory = (category) => {
    return jobs.filter(job => job.category === category);
  };

  const forceRefresh = async () => {
    console.log('[JobsDataContext] Force refresh requested');
    await loadJobs(true);
  };

  const updateJobApplicationsCount = (jobId, increment = true) => {
    console.log(`[JobsDataContext] ${increment ? 'Incrementing' : 'Decrementing'} applications count for job ${jobId}`);
    setJobs(prevJobs =>
      prevJobs.map(job =>
        job.id === parseInt(jobId)
          ? {
              ...job,
              applicationsCount: increment
                ? (job.applicationsCount || 0) + 1
                : Math.max((job.applicationsCount || 0) - 1, 0)
            }
          : job
      )
    );
  };

  const getCacheAge = () => {
    if (!lastFetchTimeRef.current) return null;
    return Math.floor((Date.now() - lastFetchTimeRef.current) / 1000);
  };

  const isCacheStale = () => {
    if (!lastFetchTimeRef.current) return true;
    return (Date.now() - lastFetchTimeRef.current) >= CACHE_DURATION;
  };

  const value = {
    jobs,
    loading,
    error,
    getJobById,
    getJobsByCompany,
    getJobsByCategory,
    refetch: loadJobs,
    forceRefresh,
    updateJobApplicationsCount,
    getCacheAge,
    isCacheStale,
    lastFetchTime: lastFetchTimeRef.current,
    totalJobs: jobs.length
  };

  return (
    <JobsDataContext.Provider value={value}>
      {children}
    </JobsDataContext.Provider>
  );
};