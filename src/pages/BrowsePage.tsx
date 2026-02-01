import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout';
import { BrowseView } from '@/components/browse';
import { useApp } from '@/context/AppContext';
import type { Language } from '@/types';

const BrowsePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { selectedAppendixId, t } = useApp();

  const langParam = searchParams.get('lang') as Language | null;
  const appendixParam = searchParams.get('appendix');

  const appendixId = appendixParam || selectedAppendixId;

  return (
    <div>
      <PageHeader
        title={t('Browse Dictionary', 'Parcourir le dictionnaire', 'تصفح القاموس')}
        subtitle={t(
          'Select a letter to view terms',
          'Sélectionnez une lettre pour voir les termes',
          'اختر حرفًا لعرض المصطلحات'
        )}
      />

      <BrowseView
        appendixId={appendixId}
        initialLanguage={langParam || undefined}
      />
    </div>
  );
};

export default BrowsePage;
