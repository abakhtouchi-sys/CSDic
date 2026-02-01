import { useState, useCallback, useEffect } from 'react';
import { appendixApi } from '@/services/api';
import type { Appendix, AppendixWithTerms, SearchParams, BrowseLetterCount } from '@/types';

interface UseAppendixesReturn {
  appendixes: Appendix[];
  isLoading: boolean;
  error: string | null;
  loadAppendixes: () => Promise<void>;
  refresh: () => Promise<void>;
}

export function useAppendixes(autoLoad: boolean = true): UseAppendixesReturn {
  const [appendixes, setAppendixes] = useState<Appendix[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const loadAppendixes = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await appendixApi.getAll();
      setAppendixes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load appendixes');
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  const refresh = useCallback(async () => {
    await loadAppendixes();
  }, [loadAppendixes]);
  
  useEffect(() => {
    if (autoLoad) {
      loadAppendixes();
    }
  }, []);
  
  return {
    appendixes,
    isLoading,
    error,
    loadAppendixes,
    refresh,
  };
}

// Hook for single appendix with terms
interface UseAppendixReturn {
  appendix: AppendixWithTerms | null;
  letterCounts: BrowseLetterCount[];
  isLoading: boolean;
  error: string | null;
  loadAppendix: (id: number, params?: SearchParams) => Promise<void>;
  loadLetterCounts: (id: number, language?: string) => Promise<void>;
  setPage: (page: number) => void;
  refresh: () => Promise<void>;
}

export function useAppendix(appendixId?: number): UseAppendixReturn {
  const [appendix, setAppendix] = useState<AppendixWithTerms | null>(null);
  const [letterCounts, setLetterCounts] = useState<BrowseLetterCount[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentId, setCurrentId] = useState<number | undefined>(appendixId);
  const [currentParams, setCurrentParams] = useState<SearchParams>({});
  
  const loadAppendix = useCallback(async (id: number, params: SearchParams = {}) => {
    setIsLoading(true);
    setError(null);
    setCurrentId(id);
    setCurrentParams(params);
    
    try {
      const data = await appendixApi.getById(id, params);
      setAppendix(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load appendix');
      setAppendix(null);
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  const loadLetterCounts = useCallback(async (id: number, language: string = 'ENGLISH') => {
    try {
      const data = await appendixApi.browse(id, { language });
      setLetterCounts(data);
    } catch (err) {
      console.error('Failed to load letter counts:', err);
      setLetterCounts([]);
    }
  }, []);
  
  const setPage = useCallback((page: number) => {
    if (currentId) {
      loadAppendix(currentId, { ...currentParams, page });
    }
  }, [loadAppendix, currentId, currentParams]);
  
  const refresh = useCallback(async () => {
    if (currentId) {
      await loadAppendix(currentId, currentParams);
    }
  }, [loadAppendix, currentId, currentParams]);
  
  useEffect(() => {
    if (appendixId) {
      loadAppendix(appendixId);
      loadLetterCounts(appendixId);
    }
  }, [appendixId]);
  
  return {
    appendix,
    letterCounts,
    isLoading,
    error,
    loadAppendix,
    loadLetterCounts,
    setPage,
    refresh,
  };
}

export default useAppendixes;
