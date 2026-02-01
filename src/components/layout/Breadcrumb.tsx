import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { useApp } from '@/context/AppContext';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  showHome?: boolean;
  className?: string;
}

const Breadcrumb: React.FC<BreadcrumbProps> = ({
  items,
  showHome = true,
  className = '',
}) => {
  const { t, isRtl } = useApp();
  
  const allItems: BreadcrumbItem[] = showHome
    ? [{ label: t('Home', 'Accueil', 'الرئيسية'), path: '/' }, ...items]
    : items;
  
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className={'flex items-center flex-wrap gap-1 text-sm ' + (isRtl ? 'flex-row-reverse' : '')}>
        {allItems.map((item, index) => {
          const isLast = index === allItems.length - 1;
          
          return (
            <li key={index} className="flex items-center">
              {index > 0 && (
                <ChevronRight className={'w-4 h-4 mx-1 text-secondary-400 ' + (isRtl ? 'rotate-180' : '')} />
              )}
              
              {isLast || !item.path ? (
                <span className={'font-medium ' + (isLast ? 'text-secondary-900' : 'text-secondary-500')}>
                  {index === 0 && showHome ? (
                    <span className="flex items-center gap-1">
                      <Home className="w-4 h-4" />
                      <span className="hidden sm:inline">{item.label}</span>
                    </span>
                  ) : (
                    item.label
                  )}
                </span>
              ) : (
                <Link
                  to={item.path}
                  className="text-secondary-500 hover:text-primary-600 transition-colors"
                >
                  {index === 0 && showHome ? (
                    <span className="flex items-center gap-1">
                      <Home className="w-4 h-4" />
                      <span className="hidden sm:inline">{item.label}</span>
                    </span>
                  ) : (
                    item.label
                  )}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumb;
