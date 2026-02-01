import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Loader2, Sliders } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAutocomplete } from '@/hooks/useTerms';
import { useDebouncedCallback } from '@/hooks/useDebounce';
import { useApp } from '@/context/AppContext';
import { Checkbox } from '@/components/common';
import type { Term, Language } from '@/types';

interface SearchOptions {
  matchCase: boolean;
  wholeWord: boolean;
  searchEnglish: boolean;
  searchFrench: boolean;
  searchArabic: boolean;
  includeAlsoCalled: boolean;
  includeAcronyms: boolean;
  includeDefinitions: boolean;
}

interface SearchBarProps {
  onSearch?: (query: string, options: SearchOptions) => void;
  initialQuery?: string;
  initialOptions?: Partial<SearchOptions>;
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  initialQuery = '',
  initialOptions = {},
  placeholder,
  autoFocus = false,
  className = '',
}) => {
  const navigate = useNavigate();
  const { displaySettings, updateDisplaySettings, t } = useApp();
  const [query, setQuery] = useState(initialQuery);
  const [isOpen, setIsOpen] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const [options, setOptions] = useState<SearchOptions>({
    matchCase: false,
    wholeWord: false,
    searchEnglish: displaySettings.languages.ENGLISH.visible,
    searchFrench: displaySettings.languages.FRENCH.visible,
    searchArabic: displaySettings.languages.ARABIC.visible,
    includeAlsoCalled: false,
    includeAcronyms: false,
    includeDefinitions: false,
    ...initialOptions
  });

  // Sync internal options when displaySettings change externally
  useEffect(() => {
    setOptions(prev => ({
      ...prev,
      searchEnglish: displaySettings.languages.ENGLISH.visible,
      searchFrench: displaySettings.languages.FRENCH.visible,
      searchArabic: displaySettings.languages.ARABIC.visible,
    }));
  }, [displaySettings.languages.ENGLISH.visible, displaySettings.languages.FRENCH.visible, displaySettings.languages.ARABIC.visible]);

  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const optionsRef = useRef<HTMLDivElement>(null);

  const { suggestions, isLoading, search, clear } = useAutocomplete();

  const optionsRefForSearch = useRef(options);
  useEffect(() => {
    optionsRefForSearch.current = options;
  }, [options]);

  const debouncedSearch = useDebouncedCallback((value: string) => {
    if (value.length >= 1) {
      search(value, {
        ...optionsRefForSearch.current,
        language: displaySettings.sortLanguage
      });
      setIsOpen(true);
    } else {
      clear();
      setIsOpen(false);
    }
  }, 300);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setHighlightedIndex(-1);
    debouncedSearch(value);
  };

  const toggleLanguage = (langKey: 'searchEnglish' | 'searchFrench' | 'searchArabic') => {
    const mapping: Record<string, Language> = {
      searchEnglish: 'ENGLISH',
      searchFrench: 'FRENCH',
      searchArabic: 'ARABIC'
    };

    const lang = mapping[langKey];
    const currentLanguages = displaySettings.languages;
    const activeLanguagesCount = Object.values(currentLanguages).filter(l => l.visible).length;

    // Ensure at least one language is always selected
    if (currentLanguages[lang].visible && activeLanguagesCount <= 1) {
      return;
    }

    updateDisplaySettings({
      languages: {
        ...currentLanguages,
        [lang]: {
          ...currentLanguages[lang],
          visible: !currentLanguages[lang].visible,
        },
      },
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setIsOpen(false);
      setShowOptions(false);
      if (onSearch) {
        onSearch(query.trim(), options);
      } else {
        const params = new URLSearchParams();
        params.set('q', query.trim());
        if (options.matchCase) params.set('matchCase', 'true');
        if (options.wholeWord) params.set('wholeWord', 'true');
        if (!options.searchEnglish) params.set('searchEnglish', 'false');
        if (!options.searchFrench) params.set('searchFrench', 'false');
        if (!options.searchArabic) params.set('searchArabic', 'false');
        if (options.includeAlsoCalled) params.set('includeAlsoCalled', 'true');
        if (options.includeAcronyms) params.set('includeAcronyms', 'true');
        if (options.includeDefinitions) params.set('includeDefinitions', 'true');
        navigate('/search?' + params.toString());
      }
    }
  };

  const handleSuggestionClick = (term: Term) => {
    setQuery('');
    setIsOpen(false);
    clear();
    navigate('/term/' + term.TERMID);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev => prev < suggestions.length - 1 ? prev + 1 : prev);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        if (highlightedIndex >= 0) {
          e.preventDefault();
          handleSuggestionClick(suggestions[highlightedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setHighlightedIndex(-1);
        break;
    }
  };

  const handleClear = () => {
    setQuery('');
    clear();
    setIsOpen(false);
    inputRef.current?.focus();
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        !inputRef.current?.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
      if (
        optionsRef.current &&
        !optionsRef.current.contains(e.target as Node) &&
        !(e.target as HTMLElement).closest('.options-toggle')
      ) {
        setShowOptions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getTermDisplay = (term: Term): string => {
    if (displaySettings.languages.ENGLISH.visible && term.ENGLISH) return term.ENGLISH;
    if (displaySettings.languages.FRENCH.visible && term.FRENCH) return term.FRENCH;
    if (displaySettings.languages.ARABIC.visible && term.ARABIC) return term.ARABIC;
    return term.ENGLISH || term.FRENCH || term.ARABIC || '';
  };

  const defaultPlaceholder = t(
    'Search terms...',
    'Rechercher des termes...',
    'البحث عن المصطلحات...'
  );

  return (
    <div className={'relative ' + className}>
      <form onSubmit={handleSubmit}>
        <div className="relative flex items-center gap-2">
          <div className="relative flex-1">
            <Search className={'absolute top-1/2 -translate-y-1/2 w-5 h-5 text-secondary-400 left-4'} />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onFocus={() => suggestions.length > 0 && setIsOpen(true)}
              placeholder={placeholder || defaultPlaceholder}
              autoFocus={autoFocus}
              className={
                'w-full py-3 pr-12 pl-12 border border-secondary-300 rounded-xl ' +
                'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ' +
                'text-secondary-900 placeholder-secondary-400'
              }
              autoComplete="off"
            />

            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
              {isLoading ? (
                <Loader2 className="w-5 h-5 text-secondary-400 animate-spin" />
              ) : query ? (
                <button
                  type="button"
                  onClick={handleClear}
                  className="p-1 hover:bg-secondary-100 rounded-full transition-colors"
                >
                  <X className="w-4 h-4 text-secondary-400" />
                </button>
              ) : null}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowOptions(!showOptions)}
            className={
              'options-toggle p-3 rounded-xl border transition-all flex-shrink-0 ' +
              (showOptions || Object.entries(options).some(([key, value]) =>
                value === true && !['searchEnglish', 'searchFrench', 'searchArabic'].includes(key)
              )
                ? 'bg-primary-50 border-primary-200 text-primary-600 shadow-sm'
                : 'bg-white border-secondary-300 text-secondary-400 hover:text-secondary-600')
            }
            title={t('Search Options', 'Options de recherche', 'خيارات البحث')}
          >
            <Sliders className="w-5 h-5" />
          </button>
        </div>
      </form>

      {/* Options Panel */}
      {showOptions && (
        <div
          ref={optionsRef}
          className="absolute z-50 right-0 mt-2 w-72 bg-white border border-secondary-200 rounded-xl shadow-xl p-4 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-secondary-100 pb-2">
            <h4 className="font-bold text-secondary-900 text-sm">
              {t('Search Options', 'Options de recherche', 'خيارات البحث')}
            </h4>
            <button
              className="text-xs text-primary-600 hover:text-primary-700 font-medium"
              onClick={() => setOptions({
                matchCase: false,
                wholeWord: false,
                searchEnglish: true,
                searchFrench: true,
                searchArabic: true,
                includeAlsoCalled: false,
                includeAcronyms: false,
                includeDefinitions: false
              })}
            >
              {t('Reset', 'Réinitialiser', 'إعادة ضبط')}
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <p className="text-[10px] font-bold text-secondary-400 uppercase tracking-wider mb-2">
                {t('Languages', 'Langues', 'اللغات')}
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                <Checkbox
                  id="search-en"
                  label="EN"
                  checked={options.searchEnglish}
                  onChange={() => toggleLanguage('searchEnglish')}
                />
                <Checkbox
                  id="search-fr"
                  label="FR"
                  checked={options.searchFrench}
                  onChange={() => toggleLanguage('searchFrench')}
                />
                <Checkbox
                  id="search-ar"
                  label="AR"
                  checked={options.searchArabic}
                  onChange={() => toggleLanguage('searchArabic')}
                />
              </div>
            </div>

            <div className="h-px bg-secondary-100 my-1" />

            <div>
              <p className="text-[10px] font-bold text-secondary-400 uppercase tracking-wider mb-2">
                {t('Matching', 'Correspondance', 'المطابقة')}
              </p>
              <div className="space-y-2">
                <Checkbox
                  id="match-case"
                  label={t('Match case', 'Respecter la casse', 'مطابقة حالة الأحرف')}
                  checked={options.matchCase}
                  onChange={() => setOptions(prev => ({ ...prev, matchCase: !prev.matchCase }))}
                />
                <Checkbox
                  id="whole-word"
                  label={t('Whole word', 'Mot entier', 'كلمة كاملة')}
                  checked={options.wholeWord}
                  onChange={() => setOptions(prev => ({ ...prev, wholeWord: !prev.wholeWord }))}
                />
              </div>
            </div>

            <div className="h-px bg-secondary-100 my-1" />

            <div>
              <p className="text-[10px] font-bold text-secondary-400 uppercase tracking-wider mb-2">
                {t('Include Fields', 'Inclure les champs', 'تضمين الحقول')}
              </p>
              <div className="space-y-2">
                <Checkbox
                  id="search-socalled"
                  label={t('Also called', 'Aussi appelé', 'يسمى أيضا')}
                  checked={options.includeAlsoCalled}
                  onChange={() => setOptions(prev => ({ ...prev, includeAlsoCalled: !prev.includeAlsoCalled }))}
                />
                <Checkbox
                  id="search-acronyms"
                  label={t('Acronyms', 'Acronymes', 'الاختصارات')}
                  checked={options.includeAcronyms}
                  onChange={() => setOptions(prev => ({ ...prev, includeAcronyms: !prev.includeAcronyms }))}
                />
                <Checkbox
                  id="search-definitions"
                  label={t('Definitions', 'Définitions', 'التعريفات')}
                  checked={options.includeDefinitions}
                  onChange={() => setOptions(prev => ({ ...prev, includeDefinitions: !prev.includeDefinitions }))}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {isOpen && suggestions.length > 0 && (
        <div
          ref={dropdownRef}
          className="absolute z-40 w-full mt-2 bg-white border border-secondary-200 rounded-xl shadow-lg overflow-hidden"
        >
          <ul className="max-h-80 overflow-auto py-2">
            {suggestions.map((term, index) => (
              <li key={term.TERMID}>
                <button
                  type="button"
                  onClick={() => handleSuggestionClick(term)}
                  className={
                    'w-full px-4 py-3 text-left hover:bg-secondary-50 transition-colors ' +
                    (highlightedIndex === index ? 'bg-secondary-50' : '')
                  }
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-secondary-900 truncate">
                        {getTermDisplay(term)}
                      </p>
                      <p className="text-sm text-secondary-500 truncate mt-0.5">
                        {displaySettings.languages.ENGLISH.visible && term.ENGLISH && (
                          <span className="mr-3">EN: {term.ENGLISH}</span>
                        )}
                        {displaySettings.languages.FRENCH.visible && term.FRENCH && (
                          <span className="mr-3">FR: {term.FRENCH}</span>
                        )}
                        {displaySettings.languages.ARABIC.visible && term.ARABIC && (
                          <span className="font-arabic">AR: {term.ARABIC}</span>
                        )}
                      </p>
                    </div>
                    {(displaySettings.languages.ENGLISH.visible && term.ENGLISHACRONYM && displaySettings.languages.ENGLISH.fields.acronym) ||
                      (displaySettings.languages.FRENCH.visible && term.FRENCHACRONYM && displaySettings.languages.FRENCH.fields.acronym) ||
                      (displaySettings.languages.ARABIC.visible && term.ARABICACRONYM && displaySettings.languages.ARABIC.fields.acronym) ? (
                      <span className="flex-shrink-0 px-2 py-0.5 text-xs bg-secondary-100 text-secondary-600 rounded">
                        ({term.ENGLISHACRONYM || term.FRENCHACRONYM || term.ARABICACRONYM})
                      </span>
                    ) : null}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default SearchBar;
