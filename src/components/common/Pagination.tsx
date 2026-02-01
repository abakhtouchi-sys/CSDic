import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, FileText, Loader2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import Button from './Button';
import Select from './Select';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems?: number;
  itemsPerPage?: number;
  onItemsPerPageChange?: (count: number) => void;
  showItemsPerPage?: boolean;
  onExport?: () => void;
  isExporting?: boolean;
  className?: string;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  itemsPerPage = 20,
  onItemsPerPageChange,
  showItemsPerPage = true,
  onExport,
  isExporting = false,
  className = '',
}) => {
  const { t } = useApp();

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const showEllipsis = totalPages > 7;

    if (!showEllipsis) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }

    return pages;
  };

  const itemsPerPageOptions = [
    { value: 10, label: t('Display 10', 'Afficher 10', 'عرض 10') },
    { value: 20, label: t('Display 20', 'Afficher 20', 'عرض 20') },
    { value: 50, label: t('Display 50', 'Afficher 50', 'عرض 50') },
    { value: 100, label: t('Display 100', 'Afficher 100', 'عرض 100') },
  ];

  if (totalPages <= 1 && !showItemsPerPage) return null;

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems || 0);

  return (
    <div className={`flex flex-col md:flex-row items-center justify-between gap-4 py-3 border-t border-secondary-100 ${className}`}>
      {/* Items info & per page */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        {totalItems !== undefined && (
          <span className="text-sm text-secondary-600 font-medium">
            {t(
              `Showing ${startItem} to ${endItem} of ${totalItems} results`,
              `Affichage de ${startItem} à ${endItem} sur ${totalItems} résultats`,
              `عرض من ${startItem} إلى ${endItem} من إجمالي ${totalItems} نتيجة`
            )}
          </span>
        )}
        {showItemsPerPage && onItemsPerPageChange && (
          <div className="flex items-center gap-2">
            <Select
              options={itemsPerPageOptions}
              value={itemsPerPage}
              onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
              className="w-32 py-1 h-9 text-sm"
            />
          </div>
        )}
        {onExport && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onExport}
            disabled={isExporting}
            title={t('Export to Word', 'Exporter vers Word', 'تصدير إلى وورد')}
            className="h-9 px-3 text-primary-600 hover:text-primary-700 hover:bg-primary-50"
          >
            {isExporting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FileText className="w-4 h-4" />
            )}
            <span className="ml-1.5 text-sm font-medium hidden sm:inline">
              {t('Word', 'Word', 'وورد')}
            </span>
          </Button>
        )}
      </div>

      {/* Page navigation */}
      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          {/* First page */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPageChange(1)}
            disabled={currentPage === 1}
            title={t('First page', 'Première page', 'الصفحة الأولى')}
            className="h-9 w-9 p-0"
          >
            <ChevronsLeft className="w-4 h-4" />
          </Button>

          {/* Previous page */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            title={t('Previous page', 'Page précédente', 'الصفحة السابقة')}
            className="h-9 w-9 p-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          {/* Page numbers */}
          <div className="flex items-center gap-1 mx-1">
            {getPageNumbers().map((page, index) => (
              page === '...' ? (
                <span key={`ellipsis-${index}`} className="px-1 text-secondary-400">
                  ...
                </span>
              ) : (
                <Button
                  key={page}
                  variant={currentPage === page ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => onPageChange(page as number)}
                  className={`h-9 min-w-[36px] ${currentPage === page ? 'shadow-sm' : ''}`}
                >
                  {page}
                </Button>
              )
            ))}
          </div>

          {/* Next page */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            title={t('Next page', 'Page suivante', 'الصفحة التالية')}
            className="h-9 w-9 p-0"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>

          {/* Last page */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPageChange(totalPages)}
            disabled={currentPage === totalPages}
            title={t('Last page', 'Dernière page', 'الصفحة الأخيرة')}
            className="h-9 w-9 p-0"
          >
            <ChevronsRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default Pagination;
