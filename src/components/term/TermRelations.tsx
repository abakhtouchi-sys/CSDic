import React from 'react';
import { Link } from 'react-router-dom';
import { Link as LinkIcon, GitCompare, ArrowUp, ArrowDown, Copy } from 'lucide-react';
import { Card, Badge } from '@/components/common';
import { useApp } from '@/context/AppContext';
import { getRelatedTermLabel } from '@/utils/formatters';
import type { TermWithRelations, RelatedTerm, FieldVisibility, Language } from '@/types';

interface TermRelationsProps {
  term: TermWithRelations;
  fields: FieldVisibility;
  className?: string;
  variant?: 'card' | 'list';
  language?: Language; // Add forced language support
}

const TermRelations: React.FC<TermRelationsProps> = ({
  term,
  fields,
  className = '',
  variant = 'card',
  language,
}) => {
  const { t } = useApp();

  const renderRelatedTerm = (related: RelatedTerm, relationType: string, isRtl: boolean = false) => {
    // Section-specific language override
    const targetLang = language || (t('ENGLISH', 'FRENCH', 'ARABIC') as Language);
    const label = getRelatedTermLabel(related, targetLang);

    // Fetch sectional acronym
    const acronym = targetLang === 'ENGLISH'
      ? related.ENGLISHACRONYM
      : targetLang === 'FRENCH'
        ? related.FRENCHACRONYM
        : related.ARABICACRONYM;

    if (!label) return null;

    // Requirement: Acronym between brackets/parentheses for regular relations, hidden for synonyms
    const displayLabel = (relationType === 'synonyms' || !acronym)
      ? label
      : `${label} (${acronym})`;

    return (
      <Link
        key={related.TERMID}
        to={'/term/' + related.TERMID}
        className={'flex items-center gap-2 p-2 rounded-lg hover:bg-secondary-100 text-secondary-700 hover:text-primary-600 transition-colors ' + (isRtl ? 'flex-row-reverse' : '')}
      >
        <span className={'truncate flex-1 ' + (targetLang === 'ARABIC' ? 'font-arabic text-right' : '')}>
          {displayLabel}
        </span>
      </Link>
    );
  };

  const RelationSection: React.FC<{
    title: string;
    icon: React.ReactNode;
    items: RelatedTerm[];
    show: boolean;
    type: string;
  }> = ({ title, icon, items, show, type }) => {
    if (!show || !items || items.length === 0) return null;

    const targetLang = language || (t('ENGLISH', 'FRENCH', 'ARABIC') as Language);
    const isRtl = targetLang === 'ARABIC';

    if (variant === 'list') {
      return (
        <div className="space-y-2">
          <div className={'flex items-center gap-2 text-sm font-semibold text-secondary-500 uppercase tracking-wider ' + (isRtl ? 'flex-row-reverse' : '')}>
            {icon}
            <span>{title}</span>
            <span className="ml-1 opacity-50">({items.length})</span>
          </div>
          <div className={'grid grid-cols-1 sm:grid-cols-2 gap-1 border-secondary-100 py-1 ' + (isRtl ? 'border-r-2 pr-4' : 'border-l-2 pl-4')}>
            {items.map((item) => renderRelatedTerm(item, type, isRtl))}
          </div>
        </div>
      );
    }

    return (
      <Card className="mb-4">
        <div className={'flex items-center gap-2 mb-3 ' + (isRtl ? 'flex-row-reverse' : '')}>
          {icon}
          <h4 className={'font-medium text-secondary-700 ' + (isRtl ? 'font-arabic' : '')}>{title}</h4>
          <Badge variant="default" size="sm" className="flex-shrink-0">{items.length}</Badge>
        </div>
        <div className="space-y-1">
          {items.map((item) => renderRelatedTerm(item, type, isRtl))}
        </div>
      </Card>
    );
  };

  return (
    <div className={className + " space-y-6"}>
      <RelationSection
        title={t('See Also', 'Voir aussi', 'انظر أيضا')}
        icon={<LinkIcon className="w-4 h-4 text-blue-500" />}
        items={term.seeAlso}
        show={fields.seeAlso}
        type="seeAlso"
      />

      <RelationSection
        title={t('Compare To', 'Comparer à', 'قارن مع')}
        icon={<GitCompare className="w-4 h-4 text-purple-500" />}
        items={term.compareTo}
        show={fields.compareTo}
        type="compareTo"
      />

      <RelationSection
        title={t('Super Topic Of', 'Sujet parent de', 'موضوع رئيسي لـ')}
        icon={<ArrowDown className="w-4 h-4 text-green-500" />}
        items={term.superTopicOf}
        show={fields.superTopicOf}
        type="superTopicOf"
      />

      <RelationSection
        title={t('Sub Topic Of', 'Sous-sujet de', 'موضوع فرعي لـ')}
        icon={<ArrowUp className="w-4 h-4 text-orange-500" />}
        items={term.subTopicOf}
        show={fields.subTopicOf}
        type="subTopicOf"
      />

      <RelationSection
        title={t('Synonyms', 'Synonymes', 'المرادفات')}
        icon={<Copy className="w-4 h-4 text-teal-500" />}
        items={term.synonyms.filter(synonym => {
          const targetLang = language || (t('ENGLISH', 'FRENCH', 'ARABIC') as Language);
          const synonymLabel = getRelatedTermLabel(synonym, targetLang);

          const mainAcronym = targetLang === 'ENGLISH'
            ? term.ENGLISHACRONYM
            : targetLang === 'FRENCH'
              ? term.FRENCHACRONYM
              : term.ARABICACRONYM;

          // Hide synonym if it matches the acronym of the main term (redundant display)
          return synonymLabel !== mainAcronym;
        })}
        show={fields.synonymOf}
        type="synonyms"
      />
    </div>
  );
};

export default TermRelations;
