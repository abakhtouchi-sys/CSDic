import React from 'react';
import { useApp } from '@/context/AppContext';
import { LoadingSpinner, EmptyState, Pagination } from '@/components/common';
import TermCard from './TermCard';
import TermTable from './TermTable';
import type { Term, DisplaySettings, ViewMode } from '@/types';

interface TermListProps {
  terms: Term[];
  displaySettings?: DisplaySettings;
  viewMode?: ViewMode;
  isLoading?: boolean;
  pagination?: {
    page: number;
    totalPages: number;
    total: number;
  };
  onPageChange?: (page: number) => void;
  onTermClick?: (term: Term) => void;
  onEdit?: (term: Term) => void;
  onDelete?: (term: Term) => void;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  onSort?: (column: string) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
}

const TermList: React.FC<TermListProps> = ({
  terms,
  displaySettings,
  viewMode,
  isLoading = false,
  pagination,
  onPageChange,
  onTermClick,
  onEdit,
  onDelete,
  sortBy,
  sortOrder,
  onSort,
  emptyTitle,
  emptyDescription,
  className = '',
}) => {
  const { displaySettings: globalSettings, t } = useApp();
  const settings = displaySettings || globalSettings;
  const mode = viewMode || settings.viewMode;
  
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
        title={emptyTitle || t('No terms found', 'Aucun terme trouvé', 'لم يتم العثور على مصطلحات')}
        description={emptyDescription}
        className={className}
      />
    );
  }
  
  return (
    <div className={className}>
      {mode === 'table' ? (
        <TermTable
          terms={terms}
          displaySettings={settings}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={onSort}
          onView={onTermClick}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ) : (
        <div className={mode === 'boxes' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
          {terms.map((term) => (
            <TermCard
              key={term.TERMID}
              term={term}
              displaySettings={settings}
              onClick={() => onTermClick?.(term)}
            />
          ))}
        </div>
      )}
      
      {pagination && pagination.totalPages > 1 && onPageChange && (
        <div className="mt-6">
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.total}
            onPageChange={onPageChange}
          />
        </div>
      )}
    </div>
  );
};

export default TermList;
