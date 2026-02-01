import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout';
import { SearchBar, AdvancedSearch, SearchResults } from '@/components/search';
import { Tabs } from '@/components/common';
import { useApp } from '@/context/AppContext';
import { termApi } from '@/services/api';
import type { Term, Language } from '@/types';

const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { t } = useApp();

  const query = searchParams.get('q') || '';

  const options = {
    matchCase: searchParams.get('matchCase') === 'true',
    wholeWord: searchParams.get('wholeWord') === 'true',
    searchEnglish: searchParams.get('searchEnglish') !== 'false',
    searchFrench: searchParams.get('searchFrench') !== 'false',
    searchArabic: searchParams.get('searchArabic') !== 'false',
    includeAlsoCalled: searchParams.get('includeAlsoCalled') === 'true',
    includeAcronyms: searchParams.get('includeAcronyms') === 'true',
    includeDefinitions: searchParams.get('includeDefinitions') === 'true',
  };

  const [results, setResults] = useState<Term[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [sortBy, setSortBy] = useState<string>('ENGLISH');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('ASC');
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  const doSearch = async (
    q: string,
    searchOptions: typeof options,
    page: number = 1,
    limit: number = itemsPerPage,
    sort: string = sortBy,
    order: 'ASC' | 'DESC' = sortOrder
  ) => {
    if (!q.trim()) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    try {
      const response = await termApi.getAll({
        q: q.trim(),
        page,
        limit,
        sortBy: sort,
        sortOrder: order,
        ...searchOptions
      });
      setResults(response.data);
      setPagination(response.pagination);
    } catch (err) {
      console.error('Search error:', err);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (query) {
      doSearch(query, options, 1, itemsPerPage, sortBy, sortOrder);
    }
  }, [
    query,
    itemsPerPage,
    sortBy,
    sortOrder,
    options.matchCase,
    options.wholeWord,
    options.searchEnglish,
    options.searchFrench,
    options.searchArabic,
    options.includeAlsoCalled,
    options.includeAcronyms,
    options.includeDefinitions
  ]);


  const handlePageChange = (page: number) => {
    doSearch(query, options, page, itemsPerPage, sortBy, sortOrder);
  };

  const handleItemsPerPageChange = (count: number) => {
    setItemsPerPage(count);
  };

  const handleSort = (key: string) => {
    if (sortBy === key) {
      setSortOrder(sortOrder === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(key);
      setSortOrder('ASC');
    }
  };

  const handleAdvancedSearch = (params: Record<string, string>) => {
    const combined = Object.values(params).filter(Boolean).join(' ');
    if (combined) {
      setSearchParams({ q: combined });
    }
  };

  const tabs = [
    {
      id: 'simple',
      label: t('Simple Search', 'Recherche simple', 'بحث بسيط'),
      content: (
        <div className="space-y-6">
          <SearchBar
            initialQuery={query}
            initialOptions={options}
            autoFocus={!query}
          />

          {(query || results.length > 0) && (
            <SearchResults
              results={results}
              isLoading={isLoading}
              query={query}
              language={sortBy as Language} // Pass current sorting language to results display and export
              itemsPerPage={itemsPerPage}
              onItemsPerPageChange={handleItemsPerPageChange}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={handleSort}
              pagination={pagination}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      ),
    },
    {
      id: 'advanced',
      label: t('Advanced Search', 'Recherche avancée', 'بحث متقدم'),
      content: (
        <AdvancedSearch onSearch={handleAdvancedSearch} />
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title={t('Search', 'Recherche', 'بحث')}
        subtitle={t(
          'Search for terms across all languages',
          'Rechercher des termes dans toutes les langues',
          'البحث عن المصطلحات في جميع اللغات'
        )}
      />

      <Tabs tabs={tabs} defaultTab="simple" />
    </div>
  );
};

export default SearchPage;
