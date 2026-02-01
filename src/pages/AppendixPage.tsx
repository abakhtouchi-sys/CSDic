import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout';
import { TermList } from '@/components/term';
import { AlphabetBar } from '@/components/browse';
import { Card, LoadingPage, EmptyState, Select } from '@/components/common';
import { useApp } from '@/context/AppContext';
import { useAppendix } from '@/hooks/useAppendixes';
import type { Language } from '@/types';

const AppendixPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { t, uiLanguage } = useApp();

  const appendixId = id ? parseInt(id) : 0;
  const [sortLanguage, setSortLanguage] = useState<Language>('ENGLISH');

  const {
    appendix,
    letterCounts,
    isLoading,
    error,
    loadAppendix,
    loadLetterCounts,
    setPage,
  } = useAppendix(appendixId);

  const selectedLetter = searchParams.get('letter');

  useEffect(() => {
    if (appendixId > 0) {
      const params: Record<string, string | number> = { limit: 20 };
      if (selectedLetter) {
        params.letter = selectedLetter;
        params.language = sortLanguage;
      }
      loadAppendix(appendixId, params);
      loadLetterCounts(appendixId, sortLanguage);
    }
  }, [appendixId, selectedLetter, sortLanguage]);

  const handleLetterSelect = (letter: string | null) => {
    if (letter) {
      setSearchParams({ letter });
    } else {
      setSearchParams({});
    }
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortLanguage(e.target.value as Language);
  };

  const getAppendixName = () => {
    if (!appendix) return '';
    if (uiLanguage === 'ARABIC') return appendix.ARABICAPPENDIX || appendix.ENGLISHAPPENDIX || appendix.FRENCHAPPENDIX;
    if (uiLanguage === 'FRENCH') return appendix.FRENCHAPPENDIX || appendix.ENGLISHAPPENDIX || appendix.ARABICAPPENDIX;
    return appendix.ENGLISHAPPENDIX || appendix.FRENCHAPPENDIX || appendix.ARABICAPPENDIX;
  };

  if (isLoading && !appendix) {
    return <LoadingPage message={t('Loading appendix...', 'Chargement de l\'annexe...', 'جاري تحميل الملحق...')} />;
  }

  if (error || !appendix) {
    return (
      <EmptyState
        icon="file"
        title={t('Appendix not found', 'Annexe non trouvée', 'الملحق غير موجود')}
        description={error || undefined}
      />
    );
  }

  return (
    <div>
      <PageHeader
        title={getAppendixName() || t('Appendix', 'Annexe', 'الملحق')}
        subtitle={
          appendix.terms
            ? appendix.terms.length + ' ' + t('terms', 'termes', 'مصطلح')
            : ''
        }
        actions={
          <Select
            value={sortLanguage}
            onChange={handleLanguageChange}
            options={[
              { value: 'ENGLISH', label: t('English', 'Anglais', 'الإنجليزية') },
              { value: 'FRENCH', label: t('French', 'Français', 'الفرنسية') },
              { value: 'ARABIC', label: t('Arabic', 'Arabe', 'العربية') },
            ]}
            className="w-36"
          />
        }
      />

      {/* Alphabet Browser */}
      <Card className="mb-6">
        <AlphabetBar
          letterCounts={letterCounts}
          selectedLetter={selectedLetter}
          onLetterSelect={handleLetterSelect}
          language={sortLanguage}
        />
      </Card>

      {/* Terms List */}
      <TermList
        terms={appendix.terms || []}
        isLoading={isLoading}
        pagination={appendix.pagination}
        onPageChange={setPage}
        emptyTitle={
          selectedLetter
            ? t('No terms for this letter', 'Aucun terme pour cette lettre', 'لا توجد مصطلحات لهذا الحرف')
            : t('No terms in this appendix', 'Aucun terme dans cette annexe', 'لا توجد مصطلحات في هذا الملحق')
        }
      />
    </div>
  );
};

export default AppendixPage;
