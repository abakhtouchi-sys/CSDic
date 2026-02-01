import { useState, useCallback, useEffect } from 'react';
import { termApi } from '@/services/api';
import type { Term, TermWithRelations, SearchParams, AutocompleteParams } from '@/types';

interface UseTermsOptions {
  autoLoad?: boolean;
  initialParams?: SearchParams;
}

interface UseTermsReturn {
  terms: Term[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  isLoading: boolean;
  error: string | null;
  loadTerms: (params?: SearchParams) => Promise<void>;
  loadMore: () => Promise<void>;
  refresh: () => Promise<void>;
  setPage: (page: number) => void;
}

export function useTerms(options: UseTermsOptions = {}): UseTermsReturn {
  const { autoLoad = true, initialParams = {} } = options;

  const [terms, setTerms] = useState<Term[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentParams, setCurrentParams] = useState<SearchParams>(initialParams);

  const loadTerms = useCallback(async (params: SearchParams = {}) => {
    setIsLoading(true);
    setError(null);

    const mergedParams = { ...currentParams, ...params };
    setCurrentParams(mergedParams);

    try {
      const response = await termApi.getAll(mergedParams);
      setTerms(response.data);
      setPagination(response.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load terms');
    } finally {
      setIsLoading(false);
    }
  }, [currentParams]);

  const loadMore = useCallback(async () => {
    if (pagination.page >= pagination.totalPages || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await termApi.getAll({
        ...currentParams,
        page: pagination.page + 1,
      });
      setTerms(prev => [...prev, ...response.data]);
      setPagination(response.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load more terms');
    } finally {
      setIsLoading(false);
    }
  }, [currentParams, pagination, isLoading]);

  const refresh = useCallback(async () => {
    await loadTerms(currentParams);
  }, [loadTerms, currentParams]);

  const setPage = useCallback((page: number) => {
    loadTerms({ ...currentParams, page });
  }, [loadTerms, currentParams]);

  useEffect(() => {
    if (autoLoad) {
      loadTerms(initialParams);
    }
  }, []);

  return {
    terms,
    pagination,
    isLoading,
    error,
    loadTerms,
    loadMore,
    refresh,
    setPage,
  };
}

// Hook for single term
interface UseTermReturn {
  term: TermWithRelations | null;
  isLoading: boolean;
  error: string | null;
  loadTerm: (id: number) => Promise<void>;
  refresh: () => Promise<void>;
}

export function useTerm(termId?: number): UseTermReturn {
  const [term, setTerm] = useState<TermWithRelations | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentId, setCurrentId] = useState<number | undefined>(termId);

  const loadTerm = useCallback(async (id: number) => {
    setIsLoading(true);
    setError(null);
    setCurrentId(id);

    try {
      const data = await termApi.getById(id);
      setTerm(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load term');
      setTerm(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    if (currentId) {
      await loadTerm(currentId);
    }
  }, [loadTerm, currentId]);

  useEffect(() => {
    if (termId) {
      loadTerm(termId);
    }
  }, [termId]);

  return {
    term,
    isLoading,
    error,
    loadTerm,
    refresh,
  };
}

// Hook for autocomplete
interface UseAutocompleteReturn {
  suggestions: Term[];
  isLoading: boolean;
  search: (query: string, params?: Partial<AutocompleteParams>) => Promise<void>;
  clear: () => void;
}

export function useAutocomplete(): UseAutocompleteReturn {
  const [suggestions, setSuggestions] = useState<Term[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const search = useCallback(async (query: string, params: Partial<AutocompleteParams> = {}) => {
    if (!query || query.length < 1) {
      setSuggestions([]);
      return;
    }

    setIsLoading(true);

    try {
      const data = await termApi.autocomplete({ q: query, ...params, limit: 10 });
      setSuggestions(data);
    } catch (err) {
      console.error('Autocomplete error:', err);
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clear = useCallback(() => {
    setSuggestions([]);
  }, []);

  return {
    suggestions,
    isLoading,
    search,
    clear,
  };
}

export default useTerms;
