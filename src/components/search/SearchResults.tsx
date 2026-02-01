import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, ArrowRight, LayoutGrid, Table as TableIcon } from 'lucide-react';
import { Card, Badge, EmptyState, LoadingSpinner, Pagination, Table, Column } from '@/components/common';
import { useApp } from '@/context/AppContext';
import { exportToWord } from '@/utils/wordExport';
import { termApi } from '@/services/api';
import type { Term, Language } from '@/types';

interface SearchResultsProps {
  results: Term[];
  isLoading?: boolean;
  query?: string;
  language?: Language;
  itemsPerPage?: number;
  onItemsPerPageChange?: (count: number) => void;
  pagination?: {
    page: number;
    totalPages: number;
    total: number;
  };
  onPageChange?: (page: number) => void;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  onSort?: (key: string) => void;
  className?: string;
}

const SearchResults: React.FC<SearchResultsProps> = ({
  results,
  isLoading = false,
  query,
  itemsPerPage,
  onItemsPerPageChange,
  pagination,
  onPageChange,
  sortBy,
  sortOrder,
  onSort,
  className = '',
}) => {
  const navigate = useNavigate();
  const { displaySettings, t } = useApp();
  const [viewMode, setViewMode] = useState<'boxes' | 'table'>('boxes');
  const [isExporting, setIsExporting] = useState(false);

  const handleTermClick = (termId: number) => {
    navigate(`/term/${termId}`);
  };

  const handleExport = async () => {
    if (!query && results.length === 0) return;

    setIsExporting(true);
    try {
      // Fetch all terms for the current search (without pagination limit)
      // We need to reconstruct the search options from the current logic or props
      // For now, we'll try to use the same parameters as the search, but with a high limit

      // Fetch all terms for the current search (without pagination limit)
      // We need to reconstruct the search options from the current logic or props
      // For now, we'll try to use the same parameters as the search, but with a high limit

      const result = await termApi.exportAll({
        q: query,
        page: undefined,
        limit: undefined,
        sortBy,
        sortOrder,
        // Add other search params if they are passed or available in context/props
        // Note: In a real app we might want to pass the current search options filter object to SearchResults
        // But for now, let's try to export what's in the results if we can't fetch all, 
        // OR better: use the query string since termApi.getAll handles q param
      });

      // Determine title
      const hasDefinitions =
        (displaySettings.languages.ENGLISH.visible && displaySettings.languages.ENGLISH.fields.definition) ||
        (displaySettings.languages.FRENCH.visible && displaySettings.languages.FRENCH.fields.definition) ||
        (displaySettings.languages.ARABIC.visible && displaySettings.languages.ARABIC.fields.definition);

      const title = hasDefinitions
        ? t('Dictionary', 'Dictionnaire', 'قاموس')
        : t('Glossary', 'Glossaire', 'معجم');

      await exportToWord({
        terms: result,
        displaySettings,
        orderLanguage: sortBy as Language,
        title: query ? `${title} - "${query}"` : title,
      });
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const highlightMatch = (text: string | null, searchTerm?: string): React.ReactNode => {
    if (!text || !searchTerm) return text;

    const lowerText = text.toLowerCase();
    const lowerSearch = searchTerm.toLowerCase();
    const index = lowerText.indexOf(lowerSearch);

    if (index === -1) return text;

    const before = text.slice(0, index);
    const match = text.slice(index, index + searchTerm.length);
    const after = text.slice(index + searchTerm.length);

    return (
      <>
        {before}
        <mark className="bg-yellow-200 text-secondary-900 rounded px-0.5">{match}</mark>
        {after}
      </>
    );
  };

  const renderSynonymLinks = (synonymsStr: string | undefined) => {
    if (!synonymsStr) return null;
    return synonymsStr.split(', ').map((syn, idx, arr) => {
      const [id, name] = syn.split('|');
      return (
        <React.Fragment key={id}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleTermClick(Number(id));
            }}
            className="text-primary-600 hover:underline inline-block"
          >
            {name}
          </button>
          {idx < arr.length - 1 && ', '}
        </React.Fragment>
      );
    });
  };

  // Define columns for Table view based on visibility
  const columns: Column<Term>[] = [];

  if (displaySettings.languages.ENGLISH.visible) {
    columns.push({
      key: 'ENGLISH',
      header: t('English', 'Anglais', 'الإنجليزية'),
      sortable: true,
      render: (term) => (
        <div className="flex flex-col gap-1">
          {!term.SYNONYMOF ? (
            <>
              <div className="flex items-center gap-2">
                <span className="font-medium text-secondary-900">{highlightMatch(term.ENGLISH, query)}</span>
                {displaySettings.languages.ENGLISH.fields.acronym && term.ENGLISHACRONYM && (
                  <Badge variant="default" size="sm">({term.ENGLISHACRONYM})</Badge>
                )}
              </div>
              {displaySettings.languages.ENGLISH.fields.socalled && term.ENGLISHSOCALLED && (
                <span className="text-xs text-secondary-500 italic">[{term.ENGLISHSOCALLED}]</span>
              )}
            </>
          ) : null}
          {displaySettings.languages.ENGLISH.fields.synonymOf && (
            <div className="py-0.5">
              {term.SYNONYMOF && term.SYNONYMOF_ENGLISH ? (
                <div className="flex flex-col gap-1">
                  <span className="font-medium text-secondary-900">{highlightMatch(term.ENGLISH, query)}</span>
                  <span className="text-xs text-secondary-500">
                    {t('See:', 'Voir :', 'انظر :')}{' '}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTermClick(term.SYNONYMOF!);
                      }}
                      className="text-primary-600 hover:underline"
                    >
                      {term.SYNONYMOF_ENGLISH}
                    </button>
                  </span>
                </div>
              ) : term.SYNONYMS_ENGLISH && (
                <span className="text-xs text-primary-600">
                  {t('Synonym of:', 'Synonyme de :', 'مرادف :')} {renderSynonymLinks(term.SYNONYMS_ENGLISH)}
                </span>
              )}
            </div>
          )}
          {!term.SYNONYMOF && displaySettings.languages.ENGLISH.fields.definition && term.ENGLISHDEFINITION && (
            <p className="text-sm text-secondary-600 line-clamp-2">
              {highlightMatch(term.ENGLISHDEFINITION, query)}
            </p>
          )}
        </div>
      ),
    });
  }

  if (displaySettings.languages.FRENCH.visible) {
    columns.push({
      key: 'FRENCH',
      header: t('French', 'Français', 'الفرنسية'),
      sortable: true,
      render: (term) => (
        <div className="flex flex-col gap-1">
          {!term.SYNONYMOF ? (
            <>
              <div className="flex items-center gap-2">
                <span className="text-secondary-700">{highlightMatch(term.FRENCH, query)}</span>
                {displaySettings.languages.FRENCH.fields.acronym && term.FRENCHACRONYM && (
                  <Badge variant="default" size="sm">({term.FRENCHACRONYM})</Badge>
                )}
              </div>
              {displaySettings.languages.FRENCH.fields.socalled && term.FRENCHSOCALLED && (
                <span className="text-xs text-secondary-500 italic">[{term.FRENCHSOCALLED}]</span>
              )}
            </>
          ) : null}
          {displaySettings.languages.FRENCH.fields.synonymOf && (
            <div className="py-0.5">
              {term.SYNONYMOF && term.SYNONYMOF_FRENCH ? (
                <div className="flex flex-col gap-1">
                  <span className="text-secondary-700">{highlightMatch(term.FRENCH, query)}</span>
                  <span className="text-xs text-secondary-500">
                    {t('See:', 'Voir :', 'انظر :')}{' '}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTermClick(term.SYNONYMOF!);
                      }}
                      className="text-primary-600 hover:underline"
                    >
                      {term.SYNONYMOF_FRENCH}
                    </button>
                  </span>
                </div>
              ) : term.SYNONYMS_FRENCH && (
                <span className="text-xs text-primary-600">
                  {t('Synonym of:', 'Synonyme de :', 'مرادف :')} {renderSynonymLinks(term.SYNONYMS_FRENCH)}
                </span>
              )}
            </div>
          )}
          {!term.SYNONYMOF && displaySettings.languages.FRENCH.fields.definition && term.FRENCHDEFINITION && (
            <p className="text-sm text-secondary-600 line-clamp-2">
              {highlightMatch(term.FRENCHDEFINITION, query)}
            </p>
          )}
        </div>
      ),
    });
  }

  if (displaySettings.languages.ARABIC.visible) {
    columns.push({
      key: 'ARABIC',
      header: t('Arabic', 'Arabe', 'العربية'),
      sortable: true,
      className: 'text-right',
      render: (term) => (
        <div className="flex flex-col gap-1 items-end">
          {!term.SYNONYMOF ? (
            <>
              <div className="flex items-center gap-2 flex-row-reverse">
                <span className="font-arabic text-secondary-900 text-lg">{highlightMatch(term.ARABIC, query)}</span>
                {displaySettings.languages.ARABIC.fields.acronym && term.ARABICACRONYM && (
                  <Badge variant="default" size="sm" className="font-sans">({term.ARABICACRONYM})</Badge>
                )}
              </div>
              {displaySettings.languages.ARABIC.fields.socalled && term.ARABICSOCALLED && (
                <span className="text-xs text-secondary-500 italic font-arabic">[{term.ARABICSOCALLED}]</span>
              )}
            </>
          ) : null}
          {displaySettings.languages.ARABIC.fields.synonymOf && (
            <div className="py-0.5 w-full text-right font-arabic">
              {term.SYNONYMOF && term.SYNONYMOF_ARABIC ? (
                <div className="flex flex-col gap-1 items-end">
                  <span className="font-arabic text-secondary-900 text-lg">{highlightMatch(term.ARABIC, query)}</span>
                  <span className="text-xs text-secondary-500 italic">
                    {t('See:', 'Voir :', 'انظر :')}{' '}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTermClick(term.SYNONYMOF!);
                      }}
                      className="text-primary-600 hover:underline"
                    >
                      {term.SYNONYMOF_ARABIC}
                    </button>
                  </span>
                </div>
              ) : term.SYNONYMS_ARABIC && (
                <span className="text-xs text-primary-600">
                  {t('Synonym of:', 'Synonyme de :', 'مرادف :')} {renderSynonymLinks(term.SYNONYMS_ARABIC)}
                </span>
              )}
            </div>
          )}
          {!term.SYNONYMOF && displaySettings.languages.ARABIC.fields.definition && term.ARABICDEFINITION && (
            <p className="text-sm text-secondary-600 line-clamp-2 font-arabic text-right">
              {highlightMatch(term.ARABICDEFINITION, query)}
            </p>
          )}
        </div>
      ),
    });
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <EmptyState
        icon="search"
        title={t('No results found', 'Aucun résultat trouvé', 'لم يتم العثور على نتائج')}
        description={
          query
            ? t(
              'No terms matching "' + query + '" were found.',
              'Aucun terme correspondant à "' + query + '" n\'a été trouvé.',
              'لم يتم العثور على مصطلحات مطابقة لـ "' + query + '".'
            )
            : t(
              'Try adjusting your search criteria.',
              'Essayez d\'ajuster vos critères de recherche.',
              'حاول تعديل معايير البحث.'
            )
        }
        className={className}
      />
    );
  }

  return (
    <div className={className}>
      {/* Search info & View Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
        {query ? (
          <div className="text-sm text-secondary-600">
            {t('Search results for', 'Résultats de recherche pour', 'نتائج البحث عن')}: "<strong>{query}</strong>"
          </div>
        ) : <div />}

        <div className="flex items-center bg-secondary-100 p-1 rounded-lg">
          <button
            onClick={() => setViewMode('boxes')}
            className={`flex items - center gap - 2 px - 3 py - 1.5 rounded - md text - sm font - medium transition - all ${viewMode === 'boxes'
              ? 'bg-white text-primary-600 shadow-sm'
              : 'text-secondary-600 hover:text-secondary-900'
              }`}
          >
            <LayoutGrid className="w-4 h-4" />
            {t('Boxes ', 'Boîtes', 'مربعات')}
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`flex items - center gap - 2 px - 3 py - 1.5 rounded - md text - sm font - medium transition - all ${viewMode === 'table'
              ? 'bg-white text-primary-600 shadow-sm'
              : 'text-secondary-600 hover:text-secondary-900'
              } `}
          >
            <TableIcon className="w-4 h-4" />
            {t('Table', 'Tableau', 'جدول')}
          </button>
        </div>
      </div>

      {/* Top Pagination */}
      {pagination && onPageChange && (
        <div className="mb-6">
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.total}
            itemsPerPage={itemsPerPage}
            onItemsPerPageChange={onItemsPerPageChange}
            onPageChange={onPageChange}
            onExport={handleExport}
            isExporting={isExporting}
          />
        </div>
      )}

      {/* Results list */}
      {viewMode === 'boxes' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {results.map((term) => {
            return (
              <Card
                key={term.TERMID}
                hoverable
                onClick={() => handleTermClick(term.TERMID)}
                className="group h-full flex flex-col"
              >
                <div className="flex items-start justify-between gap-4 flex-grow">
                  <div className="flex-1 min-w-0 space-y-3">
                    {/* English */}
                    {displaySettings.languages.ENGLISH.visible && (term.ENGLISH || term.ENGLISHACRONYM || term.ENGLISHSOCALLED) && (
                      <div className="space-y-1">
                        {!term.SYNONYMOF ? (
                          <>
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-secondary-400 flex-shrink-0" />
                              <h3 className="font-semibold text-secondary-900 group-hover:text-primary-600 transition-colors">
                                {highlightMatch(term.ENGLISH, query)}
                              </h3>
                              {displaySettings.languages.ENGLISH.fields.acronym && term.ENGLISHACRONYM && (
                                <Badge variant="default" size="sm">({term.ENGLISHACRONYM})</Badge>
                              )}
                            </div>
                            {displaySettings.languages.ENGLISH.fields.socalled && term.ENGLISHSOCALLED && (
                              <div className="text-xs text-secondary-500 italic pl-6">[{term.ENGLISHSOCALLED}]</div>
                            )}
                          </>
                        ) : null}
                        {displaySettings.languages.ENGLISH.fields.synonymOf && (
                          <div className={term.SYNONYMOF ? '' : 'pl-6'}>
                            {term.SYNONYMOF && term.SYNONYMOF_ENGLISH ? (
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <FileText className="w-4 h-4 text-secondary-400 flex-shrink-0" />
                                  <h3 className="font-semibold text-secondary-900 group-hover:text-primary-600 transition-colors">
                                    {highlightMatch(term.ENGLISH, query)}
                                  </h3>
                                </div>
                                <span className="text-sm text-secondary-500 block pl-6">
                                  {t('See:', 'Voir :', 'انظر :')}{' '}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleTermClick(term.SYNONYMOF!);
                                    }}
                                    className="text-primary-600 hover:underline font-medium"
                                  >
                                    {term.SYNONYMOF_ENGLISH}
                                  </button>
                                </span>
                              </div>
                            ) : term.SYNONYMS_ENGLISH && (
                              <span className="text-xs text-primary-600">
                                {t('Synonym of:', 'Synonyme de :', 'مرادف :')} {renderSynonymLinks(term.SYNONYMS_ENGLISH)}
                              </span>
                            )}
                          </div>
                        )}
                        {!term.SYNONYMOF && displaySettings.languages.ENGLISH.fields.definition && term.ENGLISHDEFINITION && (
                          <p className="text-sm text-secondary-600 line-clamp-2 pl-6">
                            {highlightMatch(term.ENGLISHDEFINITION, query)}
                          </p>
                        )}
                      </div>
                    )}

                    {/* French */}
                    {displaySettings.languages.FRENCH.visible && (term.FRENCH || term.FRENCHACRONYM || term.FRENCHSOCALLED) && (
                      <div className="space-y-1">
                        {!term.SYNONYMOF ? (
                          <>
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-secondary-400 flex-shrink-0" />
                              <h3 className="font-semibold text-secondary-900 group-hover:text-primary-600 transition-colors">
                                {highlightMatch(term.FRENCH, query)}
                              </h3>
                              {displaySettings.languages.FRENCH.fields.acronym && term.FRENCHACRONYM && (
                                <Badge variant="default" size="sm">({term.FRENCHACRONYM})</Badge>
                              )}
                            </div>
                            {displaySettings.languages.FRENCH.fields.socalled && term.FRENCHSOCALLED && (
                              <div className="text-xs text-secondary-500 italic pl-6">[{term.FRENCHSOCALLED}]</div>
                            )}
                          </>
                        ) : null}
                        {displaySettings.languages.FRENCH.fields.synonymOf && (
                          <div className={term.SYNONYMOF ? '' : 'pl-6'}>
                            {term.SYNONYMOF && term.SYNONYMOF_FRENCH ? (
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <FileText className="w-4 h-4 text-secondary-400 flex-shrink-0" />
                                  <h3 className="font-semibold text-secondary-900 group-hover:text-primary-600 transition-colors">
                                    {highlightMatch(term.FRENCH, query)}
                                  </h3>
                                </div>
                                <span className="text-sm text-secondary-500 block pl-6">
                                  {t('See:', 'Voir :', 'انظر :')}{' '}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleTermClick(term.SYNONYMOF!);
                                    }}
                                    className="text-primary-600 hover:underline font-medium"
                                  >
                                    {term.SYNONYMOF_FRENCH}
                                  </button>
                                </span>
                              </div>
                            ) : term.SYNONYMS_FRENCH && (
                              <span className="text-xs text-primary-600">
                                {t('Synonym of:', 'Synonyme de :', 'مرادف :')} {renderSynonymLinks(term.SYNONYMS_FRENCH)}
                              </span>
                            )}
                          </div>
                        )}
                        {!term.SYNONYMOF && displaySettings.languages.FRENCH.fields.definition && term.FRENCHDEFINITION && (
                          <p className="text-sm text-secondary-600 line-clamp-2 pl-6">
                            {highlightMatch(term.FRENCHDEFINITION, query)}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Arabic */}
                    {displaySettings.languages.ARABIC.visible && (term.ARABIC || term.ARABICACRONYM || term.ARABICSOCALLED) && (
                      <div className="space-y-1 text-right">
                        {!term.SYNONYMOF ? (
                          <>
                            <div className="flex items-center justify-end gap-2 flex-row-reverse">
                              <FileText className="w-4 h-4 text-secondary-400 flex-shrink-0" />
                              <h3 className="font-semibold text-secondary-900 group-hover:text-primary-600 transition-colors font-arabic text-lg">
                                {highlightMatch(term.ARABIC, query)}
                              </h3>
                              {displaySettings.languages.ARABIC.fields.acronym && term.ARABICACRONYM && (
                                <Badge variant="default" size="sm" className="font-sans">({term.ARABICACRONYM})</Badge>
                              )}
                            </div>
                            {displaySettings.languages.ARABIC.fields.socalled && term.ARABICSOCALLED && (
                              <div className="text-xs text-secondary-500 italic pr-6 font-arabic">[{term.ARABICSOCALLED}]</div>
                            )}
                          </>
                        ) : null}
                        {displaySettings.languages.ARABIC.fields.synonymOf && (
                          <div className={term.SYNONYMOF ? 'flex flex-col' : 'pr-6 font-arabic'}>
                            {term.SYNONYMOF && term.SYNONYMOF_ARABIC ? (
                              <div className="space-y-1 text-right">
                                <div className="flex items-center justify-end gap-2 flex-row-reverse">
                                  <FileText className="w-4 h-4 text-secondary-400 flex-shrink-0" />
                                  <h3 className="font-semibold text-secondary-900 group-hover:text-primary-600 transition-colors font-arabic text-lg">
                                    {highlightMatch(term.ARABIC, query)}
                                  </h3>
                                </div>
                                <span className="text-sm text-secondary-500 block pr-6 font-arabic">
                                  {t('See:', 'Voir :', 'انظر :')}{' '}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleTermClick(term.SYNONYMOF!);
                                    }}
                                    className="text-primary-600 hover:underline font-medium"
                                  >
                                    {term.SYNONYMOF_ARABIC}
                                  </button>
                                </span>
                              </div>
                            ) : term.SYNONYMS_ARABIC && (
                              <span className="text-xs text-primary-600 font-arabic">
                                {t('Synonym of:', 'Synonyme de :', 'مرادف :')} {renderSynonymLinks(term.SYNONYMS_ARABIC)}
                              </span>
                            )}
                          </div>
                        )}
                        {!term.SYNONYMOF && displaySettings.languages.ARABIC.fields.definition && term.ARABICDEFINITION && (
                          <p className="text-sm text-secondary-600 line-clamp-2 pr-6 font-arabic">
                            {highlightMatch(term.ARABICDEFINITION, query)}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Arrow */}
                  <ArrowRight className="w-5 h-5 text-secondary-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all flex-shrink-0 mt-1" />
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="mb-6">
          <Table
            data={results}
            columns={columns}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={onSort}
            onRowClick={(term) => handleTermClick(term.TERMID)}
          />
        </div>
      )}

      {/* Bottom Pagination */}
      {pagination && onPageChange && (
        <div className="mt-6">
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.total}
            itemsPerPage={itemsPerPage}
            onItemsPerPageChange={onItemsPerPageChange}
            onPageChange={onPageChange}
            onExport={handleExport}
            isExporting={isExporting}
          />
        </div>
      )}
    </div>
  );
};

export default SearchResults;
