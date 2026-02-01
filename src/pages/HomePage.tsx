import React from 'react';
import { Link } from 'react-router-dom';
import { Search, BookOpen, Layers, Settings, ArrowRight } from 'lucide-react';
import { SearchBar } from '@/components/search';
import { Card, Button } from '@/components/common';
import { useApp } from '@/context/AppContext';

const HomePage: React.FC = () => {
  const { appendixes, t } = useApp();

  return (
    <div className="max-w-4xl mx-auto">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-secondary-900 mb-4">
          {t('Multilingual Dictionary', 'Dictionnaire multilingue', 'قاموس متعدد اللغات')}
        </h1>
        <p className="text-lg text-secondary-600 mb-8">
          {t(
            'Search and browse terminology in English, French, and Arabic',
            'Recherchez et parcourez la terminologie en anglais, français et arabe',
            'ابحث وتصفح المصطلحات بالإنجليزية والفرنسية والعربية'
          )}
        </p>

        {/* Main Search */}
        <div className="max-w-2xl mx-auto">
          <SearchBar autoFocus className="shadow-lg" />
        </div>

        <div className="mt-4">
          <Link
            to="/search"
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            {t('Advanced Search', 'Recherche avancée', 'بحث متقدم')} →
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
        <Link to="/browse">
          <Card hoverable className="h-full">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-primary-100">
                <BookOpen className="w-6 h-6 text-primary-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-secondary-900 mb-1">
                  {t('Browse', 'Parcourir', 'تصفح')}
                </h3>
                <p className="text-sm text-secondary-500">
                  {t('Browse by letter', 'Parcourir par lettre', 'تصفح حسب الحرف')}
                </p>
              </div>
              <ArrowRight className="w-5 h-5 text-secondary-300" />
            </div>
          </Card>
        </Link>

        <Link to="/search">
          <Card hoverable className="h-full">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-green-100">
                <Search className="w-6 h-6 text-green-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-secondary-900 mb-1">
                  {t('Search', 'Recherche', 'بحث')}
                </h3>
                <p className="text-sm text-secondary-500">
                  {t('Advanced search', 'Recherche avancée', 'بحث متقدم')}
                </p>
              </div>
              <ArrowRight className="w-5 h-5 text-secondary-300" />
            </div>
          </Card>
        </Link>

        <Link to="/admin">
          <Card hoverable className="h-full">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-purple-100">
                <Settings className="w-6 h-6 text-purple-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-secondary-900 mb-1">
                  {t('Admin', 'Admin', 'الإدارة')}
                </h3>
                <p className="text-sm text-secondary-500">
                  {t('Manage dictionary', 'Gérer le dictionnaire', 'إدارة القاموس')}
                </p>
              </div>
              <ArrowRight className="w-5 h-5 text-secondary-300" />
            </div>
          </Card>
        </Link>
      </div>

      {/* Appendixes */}
      {appendixes.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-secondary-900">
              {t('Appendixes', 'Annexes', 'الملاحق')}
            </h2>
            <span className="text-sm text-secondary-500">
              {appendixes.length} {t('available', 'disponibles', 'متاحة')}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {appendixes.slice(0, 6).map((app) => (
              <Link key={app.APPENDIXID} to={'/appendix/' + app.APPENDIXID}>
                <Card hoverable>
                  <div className="flex items-center gap-3">
                    <Layers className="w-5 h-5 text-secondary-400" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-secondary-900 truncate">
                        {app.ENGLISHAPPENDIX || app.FRENCHAPPENDIX || app.ARABICAPPENDIX}
                      </h3>
                    </div>
                    <ArrowRight className="w-4 h-4 text-secondary-300" />
                  </div>
                </Card>
              </Link>
            ))}
          </div>

          {appendixes.length > 6 && (
            <div className="mt-4 text-center">
              <Button variant="outline" size="sm">
                {t('View All Appendixes', 'Voir toutes les annexes', 'عرض جميع الملاحق')}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default HomePage;
