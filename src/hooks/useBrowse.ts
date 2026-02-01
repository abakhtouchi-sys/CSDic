import { useState, useCallback, useEffect } from 'react';
import { termApi } from '@/services/api';
import type { Term, Language, BrowseLetterCount, SearchParams } from '@/types';

interface UseBrowseOptions {
  language?: Language;
  appendixId?: string;
  autoLoad?: boolean;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  limit?: number;
}

interface UseBrowseReturn {
  letterCounts: BrowseLetterCount[];
  selectedLetter: string | null;
  terms: Term[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  isLoading: boolean;
  isLoadingTerms: boolean;
  error: string | null;
  loadLetterCounts: (language?: Language, appendixId?: string) => Promise<void>;
  selectLetter: (letter: string | null) => void;
  loadTerms: (params?: SearchParams) => Promise<void>;
  setPage: (page: number) => void;
  setLanguage: (language: Language) => void;
  setSort: (sortBy: string, sortOrder: 'ASC' | 'DESC') => void;
  setLimit: (limit: number) => void;
  language: Language;
  sortBy: string;
  sortOrder: 'ASC' | 'DESC';
  limit: number;
}

export function useBrowse(options: UseBrowseOptions = {}): UseBrowseReturn {
  const {
    language: initialLanguage = 'ENGLISH',
    appendixId: initialAppendixId = 'main',
    autoLoad = true,
    sortBy: initialSortBy = 'ENGLISH',
    sortOrder: initialSortOrder = 'ASC',
    limit: initialLimit = 20,
  } = options;

  const [language, setLanguageState] = useState<Language>(initialLanguage);
  const [appendixId] = useState<string>(initialAppendixId);
  const [sortBy, setSortBy] = useState<string>(initialSortBy);
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>(initialSortOrder);
  const [limit, setLimitState] = useState<number>(initialLimit);
  const [letterCounts, setLetterCounts] = useState<BrowseLetterCount[]>([]);
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [terms, setTerms] = useState<Term[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: initialLimit,
    total: 0,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingTerms, setIsLoadingTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load letter counts
  const loadLetterCounts = useCallback(async (lang?: Language, appId?: string) => {
    setIsLoading(true);
    setError(null);

    const useLang = lang || language;
    const useAppId = appId || appendixId;

    try {
      const data = await termApi.browse({ language: useLang, appendixId: useAppId });
      setLetterCounts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load letters');
      setLetterCounts([]);
    } finally {
      setIsLoading(false);
    }
  }, [language, appendixId]);

  // Load terms for selected letter
  const loadTerms = useCallback(async (params: SearchParams = {}) => {
    if (!selectedLetter) {
      setTerms([]);
      return;
    }

    setIsLoadingTerms(true);
    setError(null);

    try {
      const response = await termApi.getAll({
        letter: selectedLetter,
        language,
        appendixId,
        sortBy,
        sortOrder,
        limit,
        ...params,
      });
      setTerms(response.data);
      setPagination(response.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load terms');
      setTerms([]);
    } finally {
      setIsLoadingTerms(false);
    }
  }, [selectedLetter, language, appendixId, sortBy, sortOrder, limit]);

  // Select letter
  const selectLetter = useCallback((letter: string | null) => {
    setSelectedLetter(letter);
    setPagination(prev => ({ ...prev, page: 1 }));
  }, []);

  // Set page
  const setPage = useCallback((page: number) => {
    loadTerms({ page });
  }, [loadTerms]);

  // Set language
  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    setSelectedLetter(null);
    setTerms([]);
  }, []);

  // Set sort
  const setSort = useCallback((newSortBy: string, newSortOrder: 'ASC' | 'DESC') => {
    setSortBy(newSortBy);
    setSortOrder(newSortOrder);
    setPagination(prev => ({ ...prev, page: 1 }));
  }, []);

  // Set limit
  const setLimit = useCallback((newLimit: number) => {
    setLimitState(newLimit);
    setPagination(prev => ({ ...prev, page: 1 }));
  }, []);

  // Load letter counts on init and language change
  useEffect(() => {
    if (autoLoad) {
      loadLetterCounts();
    }
  }, [language, appendixId, autoLoad, loadLetterCounts]);

  // Load terms when letter, sort or limit changes
  useEffect(() => {
    if (selectedLetter) {
      loadTerms();
    }
  }, [selectedLetter, sortBy, sortOrder, limit, loadTerms]);

  return {
    letterCounts,
    selectedLetter,
    terms,
    pagination,
    isLoading,
    isLoadingTerms,
    error,
    loadLetterCounts,
    selectLetter,
    loadTerms,
    setPage,
    setLanguage,
    setSort,
    setLimit,
    language,
    sortBy,
    sortOrder,
    limit,
  };
}

export default useBrowse;
