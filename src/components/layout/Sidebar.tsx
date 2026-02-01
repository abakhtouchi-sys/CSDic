import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X, Book, ChevronRight, Home, Search, Settings, Upload, BarChart3 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { LoadingSpinner, Badge } from '@/components/common';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  className = '',
}) => {
  const location = useLocation();
  const { appendixes, isLoadingAppendixes, t, isRtl } = useApp();

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const mainNavItems = [
    { path: '/', label: t('Home', 'Accueil', 'الرئيسية'), icon: Home },
    { path: '/browse', label: t('Browse', 'Parcourir', 'تصفح'), icon: Book },
    { path: '/search', label: t('Search', 'Rechercher', 'بحث'), icon: Search },
    { path: '/statistics', label: t('Database Statistics', 'Statistiques', 'إحصائيات قاعدة البيانات'), icon: BarChart3 },
  ];

  const adminNavItems = [
    { path: '/admin', label: t('Dashboard', 'Tableau de bord', 'لوحة التحكم'), icon: BarChart3 },
    { path: '/admin/terms', label: t('Manage Terms', 'Gérer les termes', 'إدارة المصطلحات'), icon: Book },
    { path: '/admin/import', label: t('Import Data', 'Importer des données', 'استيراد البيانات'), icon: Upload },
    { path: '/admin/settings', label: t('Settings', 'Paramètres', 'الإعدادات'), icon: Settings },
  ];

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={
          'fixed top-0 bottom-0 w-72 bg-white border-r border-secondary-200 z-50 transform transition-transform duration-300 ease-in-out overflow-hidden flex flex-col ' +
          (isRtl ? 'right-0 ' : 'left-0 ') +
          (isOpen ? 'translate-x-0' : (isRtl ? 'translate-x-full' : '-translate-x-full')) +
          ' lg:translate-x-0 lg:static lg:z-0 ' +
          className
        }
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-secondary-200">
          <Link to="/" className="flex items-center gap-2" onClick={onClose}>
            <Book className="w-6 h-6 text-primary-600" />
            <span className="font-bold text-secondary-900">
              {t('Dictionary', 'Dictionnaire', 'القاموس')}
            </span>
          </Link>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-secondary-400 hover:text-secondary-600 hover:bg-secondary-100 lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* Main Navigation */}
          <nav className="space-y-1 mb-6">
            {mainNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={
                    'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ' +
                    (isActive(item.path)
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-secondary-600 hover:bg-secondary-50 hover:text-secondary-900')
                  }
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Appendixes */}
          <div className="mb-6">
            <h3 className="px-3 mb-2 text-xs font-semibold text-secondary-400 uppercase tracking-wider">
              {t('Appendixes', 'Annexes', 'الملاحق')}
            </h3>

            {isLoadingAppendixes ? (
              <div className="flex justify-center py-4">
                <LoadingSpinner size="sm" />
              </div>
            ) : appendixes.length === 0 ? (
              <p className="px-3 py-2 text-sm text-secondary-500">
                {t('No appendixes', 'Aucune annexe', 'لا توجد ملاحق')}
              </p>
            ) : (
              <nav className="space-y-1">
                {appendixes.map((appendix) => (
                  <Link
                    key={appendix.APPENDIXID}
                    to={'/appendix/' + appendix.APPENDIXID}
                    onClick={onClose}
                    className={
                      'flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ' +
                      (isActive('/appendix/' + appendix.APPENDIXID)
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-secondary-600 hover:bg-secondary-50 hover:text-secondary-900')
                    }
                  >
                    <span className="truncate">
                      {appendix.ENGLISHAPPENDIX || appendix.FRENCHAPPENDIX || appendix.ARABICAPPENDIX}
                    </span>
                    <div className="flex items-center gap-2">
                      {appendix.termCount !== undefined && (
                        <Badge variant="default" size="sm">{appendix.termCount}</Badge>
                      )}
                      <ChevronRight className="w-4 h-4 text-secondary-400" />
                    </div>
                  </Link>
                ))}
              </nav>
            )}
          </div>

          {/* Admin Navigation */}
          <div>
            <h3 className="px-3 mb-2 text-xs font-semibold text-secondary-400 uppercase tracking-wider">
              {t('Administration', 'Administration', 'الإدارة')}
            </h3>
            <nav className="space-y-1">
              {adminNavItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className={
                      'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ' +
                      (isActive(item.path)
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-secondary-600 hover:bg-secondary-50 hover:text-secondary-900')
                    }
                  >
                    <Icon className="w-5 h-5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-secondary-200 text-xs text-secondary-400">
          <p>{t('Multilingual Dictionary', 'Dictionnaire Multilingue', 'القاموس متعدد اللغات')}</p>
          <p className="mt-1">v1.0.0</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
