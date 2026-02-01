import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { appendixApi } from '@/services/api';
import { Language, DisplaySettings, Appendix, DEFAULT_DISPLAY_SETTINGS } from '@/types';

// Context type
interface AppContextType {
  // UI Language
  uiLanguage: Language;
  setUiLanguage: (lang: Language) => void;

  // Display Settings
  displaySettings: DisplaySettings;
  setDisplaySettings: (settings: DisplaySettings) => void;
  updateDisplaySettings: (partial: Partial<DisplaySettings>) => void;

  // Appendixes
  appendixes: Appendix[];
  loadAppendixes: () => Promise<void>;
  isLoadingAppendixes: boolean;

  // Selected Appendix
  selectedAppendixId: string;
  setSelectedAppendixId: (id: string) => void;

  // Sidebar
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  closeSidebar: () => void;

  // RTL support
  isRtl: boolean;

  // Translation helper
  t: (en: string, fr?: string, ar?: string) => string;
}

// Create context
const AppContext = createContext<AppContextType | undefined>(undefined);

// Storage keys
const STORAGE_KEYS = {
  UI_LANGUAGE: 'dict_ui_language',
  DISPLAY_SETTINGS: 'dict_display_settings',
  SELECTED_APPENDIX: 'dict_selected_appendix',
};

// Provider props
interface AppProviderProps {
  children: ReactNode;
}

// Deep merge utility for settings
function deepMerge<T extends object>(target: T, source: any): T {
  const result = { ...target };
  if (!source || typeof source !== 'object') return result;

  for (const key in source) {
    if (Object.prototype.hasOwnProperty.call(source, key)) {
      const targetVal = (target as any)[key];
      const sourceVal = source[key];

      if (sourceVal && typeof sourceVal === 'object' && !Array.isArray(sourceVal) && targetVal && typeof targetVal === 'object') {
        (result as any)[key] = deepMerge(targetVal, sourceVal);
      } else {
        (result as any)[key] = sourceVal;
      }
    }
  }
  return result;
}

// Provider component
export function AppProvider({ children }: AppProviderProps) {
  // UI Language state
  const [uiLanguage, setUiLanguageState] = useState<Language>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.UI_LANGUAGE);
    return (stored as Language) || 'ENGLISH';
  });

  // Display settings state
  const [displaySettings, setDisplaySettingsState] = useState<DisplaySettings>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.DISPLAY_SETTINGS);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        return deepMerge(DEFAULT_DISPLAY_SETTINGS, parsed);
      } catch {
        return DEFAULT_DISPLAY_SETTINGS;
      }
    }
    return DEFAULT_DISPLAY_SETTINGS;
  });

  // Appendixes state
  const [appendixes, setAppendixes] = useState<Appendix[]>([]);
  const [isLoadingAppendixes, setIsLoadingAppendixes] = useState(false);

  // Selected appendix
  const [selectedAppendixId, setSelectedAppendixIdState] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.SELECTED_APPENDIX) || 'main';
  });

  // Sidebar state
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // RTL detection
  const isRtl = uiLanguage === 'ARABIC';

  // Set UI language with persistence
  const setUiLanguage = useCallback((lang: Language) => {
    setUiLanguageState(lang);
    localStorage.setItem(STORAGE_KEYS.UI_LANGUAGE, lang);
    document.documentElement.dir = lang === 'ARABIC' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang === 'ENGLISH' ? 'en' : lang === 'FRENCH' ? 'fr' : 'ar';
  }, []);

  // Set display settings with persistence
  const setDisplaySettings = useCallback((settings: DisplaySettings) => {
    setDisplaySettingsState(settings);
    localStorage.setItem(STORAGE_KEYS.DISPLAY_SETTINGS, JSON.stringify(settings));
  }, []);

  // Update partial display settings
  const updateDisplaySettings = useCallback((partial: Partial<DisplaySettings>) => {
    setDisplaySettingsState(prev => {
      const updated = { ...prev, ...partial };
      localStorage.setItem(STORAGE_KEYS.DISPLAY_SETTINGS, JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Set selected appendix with persistence
  const setSelectedAppendixId = useCallback((id: string) => {
    setSelectedAppendixIdState(id);
    localStorage.setItem(STORAGE_KEYS.SELECTED_APPENDIX, id);
  }, []);

  // Load appendixes
  const loadAppendixes = useCallback(async () => {
    setIsLoadingAppendixes(true);
    try {
      const data = await appendixApi.getAll();
      setAppendixes(data);
    } catch (error) {
      console.error('Failed to load appendixes:', error);
    } finally {
      setIsLoadingAppendixes(false);
    }
  }, []);

  // Sidebar toggle
  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen(prev => !prev);
  }, []);

  const closeSidebar = useCallback(() => {
    setIsSidebarOpen(false);
  }, []);

  // Translation helper
  const t = useCallback((en: string, fr?: string, ar?: string): string => {
    switch (uiLanguage) {
      case 'FRENCH':
        return fr || en;
      case 'ARABIC':
        return ar || en;
      default:
        return en;
    }
  }, [uiLanguage]);

  // Initialize
  useEffect(() => {
    document.documentElement.dir = uiLanguage === 'ARABIC' ? 'rtl' : 'ltr';
    document.documentElement.lang = uiLanguage === 'ENGLISH' ? 'en' : uiLanguage === 'FRENCH' ? 'fr' : 'ar';
    loadAppendixes();
  }, []);

  const value: AppContextType = {
    uiLanguage,
    setUiLanguage,
    displaySettings,
    setDisplaySettings,
    updateDisplaySettings,
    appendixes,
    loadAppendixes,
    isLoadingAppendixes,
    selectedAppendixId,
    setSelectedAppendixId,
    isSidebarOpen,
    toggleSidebar,
    closeSidebar,
    isRtl,
    t,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

// Hook to use app context
export function useApp(): AppContextType {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

export default AppContext;
