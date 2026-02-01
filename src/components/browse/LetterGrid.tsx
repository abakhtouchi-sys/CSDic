import React from 'react';
import { useApp } from '@/context/AppContext';
import type { Language, BrowseLetterCount } from '@/types';
import { ALPHABETS } from '@/types';

interface LetterGridProps {
  letterCounts: BrowseLetterCount[];
  onLetterSelect: (letter: string) => void;
  language: Language;
  className?: string;
}

const LetterGrid: React.FC<LetterGridProps> = ({
  letterCounts,
  onLetterSelect,
  language,
  className = '',
}) => {
  const { t } = useApp();
  const alphabet = ALPHABETS[language];
  
  const countMap = new Map(
    letterCounts.map(item => [item.letter.toUpperCase(), item.count])
  );
  
  const isArabic = language === 'ARABIC';
  
  const getLetterRows = () => {
    const lettersPerRow = isArabic ? 7 : 9;
    const rows: string[][] = [];
    
    for (let i = 0; i < alphabet.length; i += lettersPerRow) {
      rows.push(alphabet.slice(i, i + lettersPerRow));
    }
    
    return rows;
  };
  
  return (
    <div className={className}>
      <h3 className="text-lg font-semibold text-secondary-900 mb-4">
        {t('Browse Dictionary', 'Parcourir le dictionnaire', 'تصفح القاموس')}
      </h3>
      
      <div className="space-y-2" dir={isArabic ? 'rtl' : 'ltr'}>
        {getLetterRows().map((row, rowIndex) => (
          <div
            key={rowIndex}
            className={'flex gap-2 ' + (isArabic ? 'flex-row-reverse justify-end' : 'justify-start')}
          >
            {row.map((letter) => {
              const count = countMap.get(letter.toUpperCase()) || 0;
              const hasTerms = count > 0;
              
              return (
                <button
                  key={letter}
                  onClick={() => hasTerms && onLetterSelect(letter)}
                  disabled={!hasTerms}
                  className={
                    'flex flex-col items-center justify-center w-16 h-16 rounded-xl border-2 transition-all duration-150 ' +
                    (hasTerms
                      ? 'border-primary-200 bg-primary-50 hover:border-primary-400 hover:bg-primary-100 hover:shadow-md cursor-pointer'
                      : 'border-secondary-100 bg-secondary-50 cursor-not-allowed opacity-50') +
                    (isArabic ? ' font-arabic' : '')
                  }
                >
                  <span className={'text-xl font-bold ' + (hasTerms ? 'text-primary-700' : 'text-secondary-400')}>
                    {letter}
                  </span>
                  <span className={'text-xs ' + (hasTerms ? 'text-primary-500' : 'text-secondary-400')}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
      
      <div className="mt-6 flex items-center gap-6 text-sm text-secondary-500">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-primary-100 border-2 border-primary-200" />
          <span>{t('Has terms', 'Contient des termes', 'يحتوي على مصطلحات')}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-secondary-50 border-2 border-secondary-100 opacity-50" />
          <span>{t('No terms', 'Pas de termes', 'لا توجد مصطلحات')}</span>
        </div>
      </div>
    </div>
  );
};

export default LetterGrid;
