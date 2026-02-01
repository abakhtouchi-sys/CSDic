import React, { useState, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu, X, Search, Book, Settings, Globe, Eye,
  ChevronDown, Home
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { DisplaySettingsPanel } from '@/components/layout';
import { SearchBar } from '@/components/search';
import type { Language } from '@/types';

interface HeaderProps {
  onMenuClick?: () => void;
  showSearch?: boolean;
  className?: string;
}

const Header: React.FC<HeaderProps> = ({
  onMenuClick,
  showSearch = true,
  className = '',
}) => {
  const location = useLocation();
  const { uiLanguage, setUiLanguage, t } = useApp();
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [showDisplaySettings, setShowDisplaySettings] = useState(false);
  const displaySettingsRef = useRef<HTMLDivElement>(null);

  const navItems = [
    { path: '/', label: t('Home', 'Accueil', 'الرئيسية'), icon: Home },
    { path: '/browse', label: t('Browse', 'Parcourir', 'تصفح'), icon: Book },
    { path: '/search', label: t('Search', 'Rechercher', 'بحث'), icon: Search },
    { path: '/admin', label: t('Admin', 'Admin', 'الإدارة'), icon: Settings },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const handleLanguageChange = (lang: Language) => {
    setUiLanguage(lang);
    setShowLangDropdown(false);
  };

  const languageOptions = [
    { value: 'ENGLISH', label: 'English', flag: '🇬🇧' },
    { value: 'FRENCH', label: 'Français', flag: '🇫🇷' },
    { value: 'ARABIC', label: 'العربية', flag: '🇸🇦' },
  ];

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (displaySettingsRef.current && !displaySettingsRef.current.contains(e.target as Node)) {
        setShowDisplaySettings(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentLang = languageOptions.find(l => l.value === uiLanguage);

  return (
    <header className={'bg-white border-b border-secondary-200 sticky top-0 z-40 ' + className}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left: Logo & Menu */}
          <div className="flex items-center gap-4">
            {onMenuClick && (
              <button
                onClick={onMenuClick}
                className="p-2 rounded-lg text-secondary-600 hover:bg-secondary-100 lg:hidden"
                aria-label="Toggle menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}

            <Link to="/" className="flex items-center gap-2">
              <Book className="w-8 h-8 text-primary-600" />
              <span className="text-xl font-bold text-secondary-900 hidden sm:block">
                {t('Dictionary', 'Dictionnaire', 'القاموس')}
              </span>
            </Link>
          </div>

          {/* Center: Navigation (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={
                    'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ' +
                    (isActive(item.path)
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-secondary-600 hover:bg-secondary-50 hover:text-secondary-900')
                  }
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Search, Language, Actions */}
          <div className="flex items-center gap-2">
            {/* Search (Desktop) */}
            {showSearch && (
              <div className="hidden md:block w-64 lg:w-80">
                <SearchBar
                  placeholder={t('Quick search...', 'Recherche rapide...', 'بحث سريع...')}
                />
              </div>
            )}

            {/* Search Toggle (Mobile) */}
            {showSearch && (
              <button
                onClick={() => setShowMobileSearch(!showMobileSearch)}
                className="p-2 rounded-lg text-secondary-600 hover:bg-secondary-100 md:hidden"
                aria-label="Toggle search"
              >
                <Search className="w-5 h-5" />
              </button>
            )}

            {/* Display Settings Toggle */}
            <div className="relative" ref={displaySettingsRef}>
              <button
                onClick={() => setShowDisplaySettings(!showDisplaySettings)}
                className={
                  'p-2 rounded-lg transition-colors ' +
                  (showDisplaySettings
                    ? 'bg-primary-50 text-primary-600'
                    : 'text-secondary-600 hover:bg-secondary-100')
                }
                title={t('Display Settings', 'Paramètres d\'affichage', 'إعدادات العرض')}
              >
                <Eye className="w-5 h-5" />
              </button>

              {showDisplaySettings && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-secondary-200 rounded-xl shadow-xl z-50 overflow-hidden text-secondary-900">
                  <div className="p-3 border-b border-secondary-100 flex items-center justify-between bg-secondary-50/50">
                    <h4 className="font-bold text-sm text-secondary-900">
                      {t('Display Settings', 'Paramètres d\'affichage', 'إعدادات العرض')}
                    </h4>
                    <button
                      onClick={() => setShowDisplaySettings(false)}
                      className="p-1 hover:bg-secondary-200 rounded-full transition-colors"
                    >
                      <X className="w-3 h-3 text-secondary-500" />
                    </button>
                  </div>
                  <DisplaySettingsPanel className="!max-h-[60vh]" />
                </div>
              )}
            </div>

            {/* Language Selector */}
            <div className="relative">
              <button
                onClick={() => setShowLangDropdown(!showLangDropdown)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-secondary-600 hover:bg-secondary-100 transition-colors"
              >
                <Globe className="w-4 h-4" />
                <span className="hidden sm:inline text-sm">{currentLang?.flag}</span>
                <ChevronDown className="w-3 h-3" />
              </button>

              {showLangDropdown && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowLangDropdown(false)}
                  />
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-secondary-200 py-1 z-20">
                    {languageOptions.map((lang) => (
                      <button
                        key={lang.value}
                        onClick={() => handleLanguageChange(lang.value as Language)}
                        className={
                          'w-full flex items-center gap-3 px-4 py-2 text-sm transition-colors ' +
                          (uiLanguage === lang.value
                            ? 'bg-primary-50 text-primary-700'
                            : 'text-secondary-700 hover:bg-secondary-50')
                        }
                      >
                        <span className="text-lg">{lang.flag}</span>
                        <span>{lang.label}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>


        {/* Mobile Search Bar */}
        {showMobileSearch && showSearch && (
          <div className="py-3 border-t border-secondary-100 md:hidden">
            <SearchBar
              placeholder={t('Search...', 'Rechercher...', 'بحث...')}
              autoFocus
            />
          </div>
        )}
      </div>

      {/* Mobile Navigation */}
      <nav className="flex items-center justify-around border-t border-secondary-100 lg:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={
                'flex flex-col items-center gap-1 py-2 px-4 text-xs font-medium transition-colors ' +
                (isActive(item.path)
                  ? 'text-primary-600'
                  : 'text-secondary-500 hover:text-secondary-700')
              }
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
};

export default Header;
