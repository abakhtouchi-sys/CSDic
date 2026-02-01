import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronUp, ChevronDown, Eye, Edit, Trash2, Copy } from 'lucide-react';
import { Button, Badge, EmptyState, LoadingSpinner } from '@/components/common';
import { useApp } from '@/context/AppContext';
import { formatFullTerm } from '@/utils/formatters';
import type { Term, DisplaySettings, Language } from '@/types';

interface TermTableProps {
  terms: Term[];
  displaySettings?: DisplaySettings;
  isLoading?: boolean;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  onSort?: (column: string) => void;
  onView?: (term: Term) => void;
  onEdit?: (term: Term) => void;
  onDelete?: (term: Term) => void;
  className?: string;
}

const TermTable: React.FC<TermTableProps> = ({
  terms,
  displaySettings,
  isLoading = false,
  sortBy,
  sortOrder = 'ASC',
  onSort,
  onView,
  onEdit,
  onDelete,
  className = '',
}) => {
  const navigate = useNavigate();
  const { displaySettings: globalSettings, t } = useApp();
  const settings = displaySettings || globalSettings;

  const handleRowClick = (term: Term) => {
    if (onView) {
      onView(term);
    } else {
      navigate('/term/' + term.TERMID);
    }
  };

  const handleSort = (column: string) => {
    if (onSort) {
      onSort(column);
    }
  };

  const renderSortIcon = (column: string) => {
    if (sortBy !== column) return null;
    return sortOrder === 'ASC'
      ? <ChevronUp className="w-4 h-4" />
      : <ChevronDown className="w-4 h-4" />;
  };

  const SortableHeader: React.FC<{ column: string; children: React.ReactNode; className?: string }> = ({
    column,
    children,
    className: headerClassName = ''
  }) => (
    <th
      className={'px-4 py-3 text-left text-sm font-medium text-secondary-600 cursor-pointer hover:text-secondary-900 select-none ' + headerClassName}
      onClick={() => handleSort(column)}
    >
      <div className="flex items-center gap-1">
        {children}
        {renderSortIcon(column)}
      </div>
    </th>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (terms.length === 0) {
    return (
      <EmptyState
        icon="database"
        title={t('No terms found', 'Aucun terme trouvé', 'لم يتم العثور على مصطلحات')}
        className={className}
      />
    );
  }

  return (
    <div className={'overflow-x-auto rounded-xl border border-secondary-200 ' + className}>
      <table className="w-full">
        <thead className="bg-secondary-50 border-b border-secondary-200">
          <tr>
            {settings.languages.ENGLISH.visible && (
              <SortableHeader column="ENGLISH">
                {t('English', 'Anglais', 'الإنجليزية')}
              </SortableHeader>
            )}
            {settings.languages.FRENCH.visible && (
              <SortableHeader column="FRENCH">
                {t('French', 'Français', 'الفرنسية')}
              </SortableHeader>
            )}
            {settings.languages.ARABIC.visible && (
              <SortableHeader column="ARABIC" className="font-arabic">
                {t('Arabic', 'Arabe', 'العربية')}
              </SortableHeader>
            )}
            {settings.fields.appendix && (
              <th className="px-4 py-3 text-left text-sm font-medium text-secondary-600">
                {t('Appendix', 'Annexe', 'الملحق')}
              </th>
            )}
            {(onView || onEdit || onDelete) && (
              <th className="px-4 py-3 text-right text-sm font-medium text-secondary-600 w-32">
                {t('Actions', 'Actions', 'إجراءات')}
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-secondary-100">
          {terms.map((term) => (
            <tr
              key={term.TERMID}
              onClick={() => handleRowClick(term)}
              className="bg-white hover:bg-secondary-50 cursor-pointer transition-colors"
            >
              {[
                { key: 'ENGLISH', term: term.ENGLISH, acr: term.ENGLISHACRONYM, socalled: term.ENGLISHSOCALLED, syns: term.SYNONYMS_ENGLISH, def: term.ENGLISHDEFINITION, isRtl: false },
                { key: 'FRENCH', term: term.FRENCH, acr: term.FRENCHACRONYM, socalled: term.FRENCHSOCALLED, syns: term.SYNONYMS_FRENCH, def: term.FRENCHDEFINITION, isRtl: false },
                { key: 'ARABIC', term: term.ARABIC, acr: term.ARABICACRONYM, socalled: term.ARABICSOCALLED, syns: term.SYNONYMS_ARABIC, def: term.ARABICDEFINITION, isRtl: true },
              ].map((lang) => {
                const langKey = lang.key as Language;
                if (!settings.languages[langKey].visible) return null;

                const fullTitle = formatFullTerm(lang.term, lang.acr, lang.socalled, lang.isRtl);

                // USER REQUIREMENT: In tabular mode: By default display only Term, Acronym between brackets and Also called in the same cell
                // Definition and Synonyms should only show if explicitly enabled in global settings.
                const showDef = lang.def && settings.fields.definition;
                const showSyns = lang.syns && settings.fields.synonymOf;

                return (
                  <td key={lang.key} className={'px-4 py-4 align-top ' + (lang.isRtl ? 'text-right' : '')}>
                    <div className="space-y-1.5 min-w-[200px]">
                      <div className={'font-bold text-secondary-900 ' + (lang.isRtl ? 'font-arabic' : '')}>
                        {fullTitle || '-'}
                      </div>

                      {showDef && (
                        <div className={'text-xs text-secondary-500 line-clamp-2 ' + (lang.isRtl ? 'font-arabic' : '')}>
                          {lang.def}
                        </div>
                      )}

                      {showSyns && (
                        <div className={'flex items-start gap-1 ' + (lang.isRtl ? 'flex-row-reverse' : '')}>
                          <Copy className="w-3 h-3 text-teal-500 mt-0.5 flex-shrink-0" />
                          <span className={'text-[10px] text-secondary-400 italic ' + (lang.isRtl ? 'font-arabic' : '')}>
                            {lang.syns}
                          </span>
                        </div>
                      )}
                    </div>
                  </td>
                );
              })}

              {settings.fields.appendix && (
                <td className="px-4 py-3 align-top">
                  {term.ENGLISHAPPENDIX && (
                    <Badge variant="info" size="sm" className="whitespace-nowrap">{term.ENGLISHAPPENDIX}</Badge>
                  )}
                </td>
              )}

              {(onView || onEdit || onDelete) && (
                <td className="px-4 py-3 align-top">
                  <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                    {onView && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onView(term)}
                        className="p-1"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    )}
                    {onEdit && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(term)}
                        className="p-1"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    )}
                    {onDelete && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete(term)}
                        className="p-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TermTable;
