import React from 'react';
import { useApp } from '@/context/AppContext';
import type { Language, BrowseLetterCount } from '@/types';
import { ALPHABETS } from '@/types';

interface AlphabetBarProps {
  letterCounts: BrowseLetterCount[];
  selectedLetter: string | null;
  onLetterSelect: (letter: string | null) => void;
  language: Language;
  showCounts?: boolean;
  className?: string;
}

const AlphabetBar: React.FC<AlphabetBarProps> = ({
  letterCounts,
  selectedLetter,
  onLetterSelect,
  language,
  showCounts = true,
  className = '',
}) => {
  const { t } = useApp();
  const alphabet = ALPHABETS[language];
  
  const countMap = new Map(
    letterCounts.map(item => [item.letter.toUpperCase(), item.count])
  );
  
  const getCount = (letter: string): number => {
    return countMap.get(letter.toUpperCase()) || 0;
  };
  
  const isArabic = language === 'ARABIC';
  const totalCount = letterCounts.reduce((sum, l) => sum + l.count, 0);
  
  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-secondary-700">
          {t('Browse by Letter', 'Parcourir par lettre', 'التصفح حسب الحرف')}
        </h3>
        {selectedLetter && (
          <button
            onClick={() => onLetterSelect(null)}
            className="text-sm text-primary-600 hover:text-primary-700"
          >
            {t('Clear', 'Effacer', 'مسح')}
          </button>
        )}
      </div>
      
      <div 
        className={'flex flex-wrap gap-1 ' + (isArabic ? 'flex-row-reverse' : '')}
        dir={isArabic ? 'rtl' : 'ltr'}
      >
        {alphabet.map((letter) => {
          const count = getCount(letter);
          const isActive = selectedLetter === letter;
          const isDisabled = count === 0;
          
          return (
            <button
              key={letter}
              onClick={() => !isDisabled && onLetterSelect(isActive ? null : letter)}
              disabled={isDisabled}
              className={
                'relative min-w-[36px] h-9 px-2 rounded-lg font-medium text-sm transition-all duration-150 ' +
                (isActive
                  ? 'bg-primary-600 text-white shadow-sm'
                  : isDisabled
                    ? 'bg-secondary-50 text-secondary-300 cursor-not-allowed'
                    : 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200') +
                (isArabic ? ' font-arabic' : '')
              }
              title={showCounts ? letter + ': ' + count + ' ' + t('terms', 'termes', 'مصطلح') : letter}
            >
              {letter}
              {showCounts && count > 0 && !isActive && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold bg-primary-500 text-white rounded-full">
                  {count > 99 ? '99+' : count}
                </span>
              )}
            </button>
          );
        })}
      </div>
      
      <div className="mt-3 text-xs text-secondary-500">
        {t(totalCount + ' total terms', totalCount + ' termes au total', totalCount + ' مصطلح إجمالي')}
      </div>
    </div>
  );
};

export default AlphabetBar;
