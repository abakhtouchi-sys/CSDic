import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Search, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/common';
import { useApp } from '@/context/AppContext';

const NotFoundPage: React.FC = () => {
  const { t } = useApp();

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <div className="text-8xl font-bold text-secondary-200 mb-4">404</div>

      <h1 className="text-2xl font-bold text-secondary-900 mb-2">
        {t('Page Not Found', 'Page non trouvée', 'الصفحة غير موجودة')}
      </h1>

      <p className="text-secondary-600 mb-8 max-w-md">
        {t(
          'The page you are looking for does not exist or has been moved.',
          'La page que vous recherchez n\'existe pas ou a été déplacée.',
          'الصفحة التي تبحث عنها غير موجودة أو تم نقلها.'
        )}
      </p>

      <div className="flex flex-col sm:flex-row gap-3">
        <Link to="/">
          <Button leftIcon={<Home className="w-4 h-4" />}>
            {t('Go Home', 'Aller à l\'accueil', 'الذهاب للرئيسية')}
          </Button>
        </Link>

        <Link to="/search">
          <Button variant="outline" leftIcon={<Search className="w-4 h-4" />}>
            {t('Search', 'Recherche', 'بحث')}
          </Button>
        </Link>

        <Button variant="ghost" onClick={() => window.history.back()} leftIcon={<ArrowLeft className="w-4 h-4" />}>
          {t('Go Back', 'Retour', 'رجوع')}
        </Button>
      </div>
    </div>
  );
};

export default NotFoundPage;
