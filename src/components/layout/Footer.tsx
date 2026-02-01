import React from 'react';
import { Link } from 'react-router-dom';
import { Book, Github, Mail } from 'lucide-react';
import { useApp } from '@/context/AppContext';

interface FooterProps {
  className?: string;
}

const Footer: React.FC<FooterProps> = ({ className = '' }) => {
  const { t } = useApp();
  const currentYear = new Date().getFullYear();

  const footerLinks = [
    {
      title: t('Dictionary', 'Dictionnaire', 'القاموس'),
      links: [
        { label: t('Browse', 'Parcourir', 'تصفح'), path: '/browse' },
        { label: t('Search', 'Rechercher', 'بحث'), path: '/search' },
        { label: t('Advanced Search', 'Recherche avancée', 'بحث متقدم'), path: '/search/advanced' },
      ],
    },
    {
      title: t('Resources', 'Ressources', 'الموارد'),
      links: [
        { label: t('Appendixes', 'Annexes', 'الملاحق'), path: '/appendixes' },
        { label: t('Statistics', 'Statistiques', 'الإحصائيات'), path: '/stats' },
        { label: t('Export', 'Exporter', 'تصدير'), path: '/export' },
      ],
    },
    {
      title: t('Help', 'Aide', 'المساعدة'),
      links: [
        { label: t('About', 'À propos', 'حول'), path: '/about' },
        { label: t('Contact', 'Contact', 'اتصل بنا'), path: '/contact' },
        { label: t('API', 'API', 'واجهة برمجة التطبيقات'), path: '/api-docs' },
      ],
    },
  ];

  return (
    <footer className={'bg-secondary-900 text-secondary-300 ' + className}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main footer content */}
        <div className="py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <Book className="w-8 h-8 text-primary-400" />
              <span className="text-xl font-bold text-white">
                {t('Dictionary', 'Dictionnaire', 'القاموس')}
              </span>
            </Link>
            <p className="text-sm text-secondary-400 mb-4">
              {t(
                'A comprehensive multilingual dictionary supporting English, French, and Arabic.',
                'Un dictionnaire multilingue complet prenant en charge l\'anglais, le français et l\'arabe.',
                'قاموس شامل متعدد اللغات يدعم الإنجليزية والفرنسية والعربية.'
              )}
            </p>
            <div className="flex items-center gap-4">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-secondary-400 hover:text-white transition-colors"
                aria-label="GitHub"
              >
                <Github className="w-5 h-5" />
              </a>
              <a
                href="mailto:contact@example.com"
                className="text-secondary-400 hover:text-white transition-colors"
                aria-label="Email"
              >
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Links */}
          {footerLinks.map((section) => (
            <div key={section.title}>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
                {section.title}
              </h3>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.path}>
                    <Link
                      to={link.path}
                      className="text-sm text-secondary-400 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="py-6 border-t border-secondary-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-secondary-500">
            © {currentYear} {t('Multilingual Dictionary', 'Dictionnaire Multilingue', 'القاموس متعدد اللغات')}.
            {' '}{t('All rights reserved.', 'Tous droits réservés.', 'جميع الحقوق محفوظة.')}
          </p>
          <div className="flex items-center gap-6 text-sm">
            <Link to="/privacy" className="text-secondary-500 hover:text-white transition-colors">
              {t('Privacy', 'Confidentialité', 'الخصوصية')}
            </Link>
            <Link to="/terms" className="text-secondary-500 hover:text-white transition-colors">
              {t('Terms', 'Conditions', 'الشروط')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
