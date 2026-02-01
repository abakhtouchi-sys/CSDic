import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, LayoutGrid, Table as TableIcon, FileText } from 'lucide-react';
import { useBrowse } from '@/hooks/useBrowse';
import { useApp } from '@/context/AppContext';
import { Button, Card, Select, LoadingSpinner, Pagination, EmptyState, Table, Column, Badge } from '@/components/common';
import AlphabetBar from './AlphabetBar';
import LetterGrid from './LetterGrid';
import { exportToWord } from '@/utils/wordExport';
import { termApi } from '@/services/api';
import type { Language, Term } from '@/types';

interface BrowseViewProps {
  appendixId?: string;
  initialLanguage?: Language;
  className?: string;
}

const BrowseView: React.FC<BrowseViewProps> = ({
  appendixId = 'main',
  initialLanguage,
  className = '',
}) => {
  const navigate = useNavigate();
  const { displaySettings, t } = useApp();
  const [viewMode, setViewMode] = useState<'boxes' | 'table'>('boxes');
  const [browseUIMode, setBrowseUIMode] = useState<'grid' | 'bar'>('grid');
  const [isExporting, setIsExporting] = useState(false);

  const {
    letterCounts,
    selectedLetter,
    terms,
    pagination,
    isLoading,
    isLoadingTerms,
    selectLetter,
    setPage,
    setLanguage,
    setSort,
    setLimit,
    language,
    sortBy,
    sortOrder,
    limit,
  } = useBrowse({
    language: initialLanguage || displaySettings.sortLanguage,
    appendixId,
    sortBy: 'ENGLISH',
    sortOrder: 'ASC',
    limit: 20,
  });

  const handleTermClick = (termId: number) => {
    navigate('/term/' + termId);
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLanguage(e.target.value as Language);
  };

  const handleSort = (key: string) => {
    if (sortBy === key) {
      setSort(sortBy, sortOrder === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSort(key, 'ASC');
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      // Fetch all terms for the current letter/filter (without pagination limit)
      // Fetch all terms for the current letter/filter (without pagination limit) using the dedicated export endpoint
      const result = await termApi.exportAll({
        language,
        appendixId,
        letter: selectedLetter || undefined,
        sortBy,
        sortOrder,
        limit: undefined, // ensure no limit
        page: undefined,  // ensure no pagination
      });

      // Determine title based on language and definition visibility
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
        orderLanguage: language,
        title,
      });
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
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
                <span className="font-medium text-secondary-900">{term.ENGLISH}</span>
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
                  <span className="font-medium text-secondary-900">{term.ENGLISH}</span>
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
              {term.ENGLISHDEFINITION}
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
                <span className="text-secondary-700">{term.FRENCH}</span>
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
                  <span className="text-secondary-700">{term.FRENCH}</span>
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
              {term.FRENCHDEFINITION}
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
                <span className="font-arabic text-secondary-900 text-lg">{term.ARABIC}</span>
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
                  <span className="font-arabic text-secondary-900 text-lg">{term.ARABIC}</span>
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
              {term.ARABICDEFINITION}
            </p>
          )}
        </div>
      ),
    });
  }

  const isArabic = language === 'ARABIC';

  return (
    <div className={className}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <Select
            value={language}
            onChange={handleLanguageChange}
            options={[
              { value: 'ENGLISH', label: t('English', 'Anglais', 'الإنجليزية') },
              { value: 'FRENCH', label: t('French', 'Français', 'الفرنسية') },
              { value: 'ARABIC', label: t('Arabic', 'Arabe', 'العربية') },
            ]}
            className="w-40"
          />

          <div className="flex rounded-lg border border-secondary-200 overflow-hidden">
            <button
              onClick={() => setBrowseUIMode('grid')}
              className={'px-3 py-1.5 text-sm transition-colors ' + (browseUIMode === 'grid' ? 'bg-primary-100 text-primary-700' : 'text-secondary-600 hover:bg-secondary-50')}
            >
              {t('Grid', 'Grille', 'شبكة')}
            </button>
            <button
              onClick={() => setBrowseUIMode('bar')}
              className={'px-3 py-1.5 text-sm border-l border-secondary-200 transition-colors ' + (browseUIMode === 'bar' ? 'bg-primary-100 text-primary-700' : 'text-secondary-600 hover:bg-secondary-50')}
            >
              {t('Bar', 'Barre', 'شريط')}
            </button>
          </div>
        </div>

        {selectedLetter && (
          <div className="flex items-center bg-secondary-100 p-1 rounded-lg">
            <button
              onClick={() => setViewMode('boxes')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'boxes'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-secondary-600 hover:text-secondary-900'
                }`}
            >
              <LayoutGrid className="w-4 h-4" />
              {t('Boxes', 'Boîtes', 'مربعات')}
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'table'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-secondary-600 hover:text-secondary-900'
                }`}
            >
              <TableIcon className="w-4 h-4" />
              {t('Table', 'Tableau', 'جدول')}
            </button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <>
          {!selectedLetter && (
            browseUIMode === 'grid' ? (
              <LetterGrid
                letterCounts={letterCounts}
                onLetterSelect={selectLetter}
                language={language}
              />
            ) : (
              <Card>
                <AlphabetBar
                  letterCounts={letterCounts}
                  selectedLetter={selectedLetter}
                  onLetterSelect={selectLetter}
                  language={language}
                />
              </Card>
            )
          )}

          {selectedLetter && (
            <div>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => selectLetter(null)}
                    leftIcon={<ArrowLeft className="w-4 h-4" />}
                  >
                    {t('Back', 'Retour', 'رجوع')}
                  </Button>
                  <h2 className={'text-2xl font-bold text-secondary-900 ' + (isArabic ? 'font-arabic' : '')}>
                    {t('Letter', 'Lettre', 'حرف')}: {selectedLetter}
                  </h2>
                </div>
              </div>

              <Card className="mb-6">
                <AlphabetBar
                  letterCounts={letterCounts}
                  selectedLetter={selectedLetter}
                  onLetterSelect={selectLetter}
                  language={language}
                  showCounts={false}
                />
              </Card>

              {/* Top Pagination */}
              {pagination.total > 0 && (
                <div className="mb-6">
                  <Pagination
                    currentPage={pagination.page}
                    totalPages={pagination.totalPages}
                    totalItems={pagination.total}
                    itemsPerPage={limit}
                    onItemsPerPageChange={setLimit}
                    onPageChange={setPage}
                    onExport={handleExport}
                    isExporting={isExporting}
                  />
                </div>
              )}

              {isLoadingTerms ? (
                <div className="flex items-center justify-center py-12">
                  <LoadingSpinner size="lg" />
                </div>
              ) : terms.length === 0 ? (
                <EmptyState
                  icon="file"
                  title={t('No terms found', 'Aucun terme trouvé', 'لم يتم العثور على مصطلحات')}
                />
              ) : (
                <>
                  {viewMode === 'boxes' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                      {terms.map((term) => (
                        <Card
                          key={term.TERMID}
                          hoverable
                          onClick={() => handleTermClick(term.TERMID)}
                          className="group h-full flex flex-col"
                        >
                          <div className="flex-1 min-w-0 space-y-3">
                            {/* English */}
                            {displaySettings.languages.ENGLISH.visible && (term.ENGLISH || term.ENGLISHACRONYM || term.ENGLISHSOCALLED) && (
                              <div className="space-y-1">
                                {!term.SYNONYMOF ? (
                                  <>
                                    <div className="flex items-center gap-2">
                                      <FileText className="w-4 h-4 text-secondary-400 flex-shrink-0" />
                                      <h3 className="font-semibold text-secondary-900 group-hover:text-primary-600 transition-colors">
                                        {term.ENGLISH}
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
                                      <span className="text-sm text-secondary-500 italic flex items-center gap-2">
                                        <FileText className="w-4 h-4 text-secondary-400 flex-shrink-0" />
                                        <span>
                                          {term.ENGLISH} {t('see', 'voir', 'انظر')}{' '}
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
                                      </span>
                                    ) : term.SYNONYMS_ENGLISH && (
                                      <span className="text-xs text-primary-600">
                                        {t('Synonym of:', 'Synonyme de :', 'مرادف لـ:')} {renderSynonymLinks(term.SYNONYMS_ENGLISH)}
                                      </span>
                                    )}
                                  </div>
                                )}
                                {!term.SYNONYMOF && displaySettings.languages.ENGLISH.fields.definition && term.ENGLISHDEFINITION && (
                                  <p className="text-sm text-secondary-600 line-clamp-2 pl-6">
                                    {term.ENGLISHDEFINITION}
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
                                        {term.FRENCH}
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
                                      <span className="text-sm text-secondary-500 italic flex items-center gap-2">
                                        <FileText className="w-4 h-4 text-secondary-400 flex-shrink-0" />
                                        <span>
                                          {term.FRENCH} {t('see', 'voir', 'انظر')}{' '}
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
                                      </span>
                                    ) : term.SYNONYMS_FRENCH && (
                                      <span className="text-xs text-primary-600">
                                        {t('Synonym of:', 'Synonyme de :', 'مرادف لـ:')} {renderSynonymLinks(term.SYNONYMS_FRENCH)}
                                      </span>
                                    )}
                                  </div>
                                )}
                                {!term.SYNONYMOF && displaySettings.languages.FRENCH.fields.definition && term.FRENCHDEFINITION && (
                                  <p className="text-sm text-secondary-600 line-clamp-2 pl-6">
                                    {term.FRENCHDEFINITION}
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
                                        {term.ARABIC}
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
                                  <div className={term.SYNONYMOF ? 'flex justify-end' : 'pr-6 font-arabic text-xs text-primary-600'}>
                                    {term.SYNONYMOF && term.SYNONYMOF_ARABIC ? (
                                      <span className="text-sm text-secondary-500 italic flex items-center justify-end gap-2 flex-row-reverse">
                                        <FileText className="w-4 h-4 text-secondary-400 flex-shrink-0" />
                                        <span className="font-arabic">
                                          {term.ARABIC} {t('see', 'voir', 'انظر')}{' '}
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
                                      </span>
                                    ) : term.SYNONYMS_ARABIC && (
                                      <span>
                                        {t('Synonym of:', 'Synonyme de :', 'مرادف لـ:')} {renderSynonymLinks(term.SYNONYMS_ARABIC)}
                                      </span>
                                    )}
                                  </div>
                                )}
                                {!term.SYNONYMOF && displaySettings.languages.ARABIC.fields.definition && term.ARABICDEFINITION && (
                                  <p className="text-sm text-secondary-600 line-clamp-2 pr-6 font-arabic">
                                    {term.ARABICDEFINITION}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <Table
                      data={terms}
                      columns={columns}
                      sortBy={sortBy}
                      sortOrder={sortOrder}
                      onSort={handleSort}
                      onRowClick={(term: Term) => handleTermClick(term.TERMID)}
                    />
                  )}
                </>
              )}

              {/* Bottom Pagination */}
              {pagination.totalPages > 0 && (
                <div className="mt-6">
                  <Pagination
                    currentPage={pagination.page}
                    totalPages={pagination.totalPages}
                    totalItems={pagination.total}
                    itemsPerPage={limit}
                    onItemsPerPageChange={setLimit}
                    onPageChange={setPage}
                    onExport={handleExport}
                    isExporting={isExporting}
                  />
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default BrowseView;
