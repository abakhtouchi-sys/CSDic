import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, ArrowRight, Copy } from 'lucide-react';
import { Card, Badge } from '@/components/common';
import { useApp } from '@/context/AppContext';
import { formatFullTerm } from '@/utils/formatters';
import type { Term, DisplaySettings } from '@/types';

interface TermCardProps {
  term: Term;
  displaySettings?: DisplaySettings;
  onClick?: () => void;
  className?: string;
}

const TermCard: React.FC<TermCardProps> = ({
  term,
  displaySettings,
  onClick,
  className = '',
}) => {
  const navigate = useNavigate();
  const { displaySettings: globalSettings, t } = useApp();
  const settings = displaySettings || globalSettings;

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      navigate('/term/' + term.TERMID);
    }
  };

  const getVisibleLanguages = () => {
    const langs: Array<{
      key: 'ENGLISH' | 'FRENCH' | 'ARABIC';
      code: string;
      term: string | null;
      def: string | null;
      acr: string | null;
      socalled: string | null;
      syns: string | null;
      isRtl: boolean
    }> = [];

    // We strictly use languages that are marked as visible in settings.
    if (settings.languages.ENGLISH.visible) {
      langs.push({
        key: 'ENGLISH',
        code: 'EN',
        term: term.ENGLISH,
        def: term.ENGLISHDEFINITION,
        acr: term.ENGLISHACRONYM,
        socalled: term.ENGLISHSOCALLED,
        syns: term.SYNONYMS_ENGLISH || null,
        isRtl: false,
      });
    }
    if (settings.languages.FRENCH.visible) {
      langs.push({
        key: 'FRENCH',
        code: 'FR',
        term: term.FRENCH,
        def: term.FRENCHDEFINITION,
        acr: term.FRENCHACRONYM,
        socalled: term.FRENCHSOCALLED,
        syns: term.SYNONYMS_FRENCH || null,
        isRtl: false,
      });
    }
    if (settings.languages.ARABIC.visible) {
      langs.push({
        key: 'ARABIC',
        code: 'AR',
        term: term.ARABIC,
        def: term.ARABICDEFINITION,
        acr: term.ARABICACRONYM,
        socalled: term.ARABICSOCALLED,
        syns: term.SYNONYMS_ARABIC || null,
        isRtl: true,
      });
    }

    return langs;
  };

  const langs = getVisibleLanguages();
  if (langs.length === 0) return null;

  return (
    <Card
      hoverable
      onClick={handleClick}
      className={'group ' + className}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0 space-y-4">
          {langs.map((lang, index) => {
            const isPrimary = index === 0;
            const fullTitle = formatFullTerm(lang.term, lang.acr, lang.socalled, lang.isRtl);

            // USER REQUIREMENT: In Boxes mode: By default display only Term, Acronym between brackets and Also called, definition, and Synonym
            // This means we show definition and synonyms UNLESS explicitly disabled by user if we have a way to disable it.
            // Currently, we'll show them if they exist in the data.
            const showDef = lang.def && settings.fields.definition;
            const showSyns = lang.syns && settings.fields.synonymOf;

            if (!lang.term && !lang.def && !lang.syns) return null;

            return (
              <div key={lang.key} className={index > 0 ? 'pt-3 border-t border-secondary-100' : ''}>
                {/* Term & Acronym & Also Called */}
                <div className={'flex items-start gap-2 mb-1 ' + (lang.isRtl ? 'flex-row-reverse' : '')}>
                  {isPrimary && <FileText className="w-4 h-4 text-secondary-400 mt-1 flex-shrink-0" />}
                  {!isPrimary && <span className="text-[10px] font-bold text-secondary-400 mt-1.5 w-4 flex-shrink-0">{lang.code}:</span>}
                  <h3 className={'font-bold text-secondary-900 group-hover:text-primary-600 transition-colors ' + (lang.isRtl ? 'font-arabic text-right' : 'text-lg')}>
                    {fullTitle || t('Untitled', 'Sans titre', 'بدون عنوان')}
                  </h3>
                </div>

                {/* Definition preview */}
                {showDef && (
                  <p className={'text-sm text-secondary-600 line-clamp-2 mt-1 ' + (lang.isRtl ? 'font-arabic text-right' : '')}>
                    {lang.def}
                  </p>
                )}

                {/* Synonyms aggregated */}
                {showSyns && (
                  <div className={'flex items-start gap-1.5 mt-2 ' + (lang.isRtl ? 'flex-row-reverse' : '')}>
                    <Copy className="w-3.5 h-3.5 text-teal-500 mt-0.5 flex-shrink-0" />
                    <p className={'text-xs text-secondary-500 italic ' + (lang.isRtl ? 'font-arabic text-right' : '')}>
                      {lang.syns}
                    </p>
                  </div>
                )}
              </div>
            );
          })}

          {/* Appendix badge */}
          {settings.fields.appendix && term.ENGLISHAPPENDIX && (
            <div className="pt-1">
              <Badge variant="info" size="sm">
                {term.ENGLISHAPPENDIX}
              </Badge>
            </div>
          )}
        </div>

        <ArrowRight className="w-5 h-5 text-secondary-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all flex-shrink-0 mt-1" />
      </div>
    </Card>
  );
};

export default TermCard;
