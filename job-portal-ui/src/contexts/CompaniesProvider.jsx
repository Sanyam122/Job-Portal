import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchCompanies } from '../services/companyService';
import { CompaniesContext } from './CompaniesContext';

const CACHE_DURATION = 5 * 60 * 1000;
const FOCUS_DEBOUNCE_MS = 1000;

export const CompaniesProvider = ({ children }) => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const lastFetchTimeRef = useRef(null);
  const isFetchingRef = useRef(false);
  const abortControllerRef = useRef(null);
  const isMountedRef = useRef(false);
  const focusTimeoutRef = useRef(null);
  const hasInitialFocusFiredRef = useRef(false);

  const loadCompanies = useCallback(async (force = false) => {
    if (isFetchingRef.current) {
      if (import.meta.env.DEV) console.log('[CompaniesContext] Fetch already in progress, skipping...');
      return;
    }

    const now = Date.now();
    const cacheValid = lastFetchTimeRef.current && (now - lastFetchTimeRef.current) < CACHE_DURATION;

    if (!force && cacheValid) {
      if (import.meta.env.DEV) console.log('[CompaniesContext] Using cached data, cache is still valid');
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      isFetchingRef.current = true;
      setLoading(true);
      const result = await fetchCompanies(abortControllerRef.current.signal);
      setCompanies(result.companies || result);
      lastFetchTimeRef.current = Date.now();
      setError(null);
    } catch (err) {
      if (err.name === 'AbortError' || err.name === 'CancellationError') {
        if (import.meta.env.DEV) console.log('[CompaniesContext] Fetch aborted (expected)');
        return;
      }
      if (import.meta.env.DEV) console.error('Error loading companies:', err);
      setError('Failed to load companies. Please try again later.');
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
        isFetchingRef.current = false;
      }
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    loadCompanies();
    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (focusTimeoutRef.current) {
        clearTimeout(focusTimeoutRef.current);
      }
    };
  }, [loadCompanies]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!document.hidden && isMountedRef.current) {
        loadCompanies();
      }
    }, CACHE_DURATION);

    return () => clearInterval(interval);
  }, [loadCompanies]);

  useEffect(() => {
    const handleFocus = () => {
      if (!isMountedRef.current) return;
      
      if (focusTimeoutRef.current) {
        clearTimeout(focusTimeoutRef.current);
      }

      focusTimeoutRef.current = setTimeout(() => {
        if (!isMountedRef.current) return;
        
        if (isFetchingRef.current) {
          if (import.meta.env.DEV) console.log('[CompaniesContext] Window focused but fetch in progress, skipping...');
          return;
        }

        if (!hasInitialFocusFiredRef.current) {
          hasInitialFocusFiredRef.current = true;
          const now = Date.now();
          const cacheValid = lastFetchTimeRef.current && (now - lastFetchTimeRef.current) < CACHE_DURATION;
          if (cacheValid) {
            if (import.meta.env.DEV) console.log('[CompaniesContext] Initial focus - cache valid, skipping refetch');
            return;
          }
        }

        loadCompanies();
      }, FOCUS_DEBOUNCE_MS);
    };

    window.addEventListener('focus', handleFocus);
    return () => {
      window.removeEventListener('focus', handleFocus);
      if (focusTimeoutRef.current) {
        clearTimeout(focusTimeoutRef.current);
      }
    };
  }, [loadCompanies]);

  const getCompanyByName = (name) => {
    return companies.find(c =>
      c.name.toLowerCase().replace(/[^a-z0-9]/g, '') === name.toLowerCase().replace(/[^a-z0-9]/g, '')
    ) || null;
  };

  const getCompanyById = (id) => {
    return companies.find(c => c.id === id) || null;
  };

  const forceRefresh = async () => {
    await loadCompanies(true);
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
    companies,
    loading,
    error,
    getCompanyByName,
    getCompanyById,
    refetch: loadCompanies,
    forceRefresh,
    getCacheAge,
    isCacheStale,
    lastFetchTime: lastFetchTimeRef.current
  };

  return (
    <CompaniesContext.Provider value={value}>
      {children}
    </CompaniesContext.Provider>
  );
};