// ==================== TERM TYPES ====================

export interface Term {
  TERMID: number;
  ENGLISH: string | null;
  FRENCH: string | null;
  ARABIC: string | null;
  ENGLISHDEFINITION: string | null;
  FRENCHDEFINITION: string | null;
  ARABICDEFINITION: string | null;
  ENGLISHACRONYM: string | null;
  FRENCHACRONYM: string | null;
  ARABICACRONYM: string | null;
  ENGLISHSOCALLED: string | null;
  FRENCHSOCALLED: string | null;
  ARABICSOCALLED: string | null;
  ENGLISHDEFINITIONNBR: number | null;
  FRENCHDEFINITIONNBR: number | null;
  ARABICDEFINITIONNBR: number | null;
  SYNONYMOF: number | null;
  APPENDIXID: number;
  // Joined fields
  SYNONYMOF_ENGLISH?: string | null;
  SYNONYMOF_FRENCH?: string | null;
  SYNONYMOF_ARABIC?: string | null;
  SYNONYMS_ENGLISH?: string | null;
  SYNONYMS_FRENCH?: string | null;
  SYNONYMS_ARABIC?: string | null;
  ENGLISHAPPENDIX?: string | null;
  FRENCHAPPENDIX?: string | null;
  ARABICAPPENDIX?: string | null;
}

export interface TermWithRelations extends Term {
  seeAlso: RelatedTerm[];
  compareTo: RelatedTerm[];
  superTopicOf: RelatedTerm[];
  subTopicOf: RelatedTerm[];
  synonyms: RelatedTerm[];
  attachments: Attachment[];
}

export interface RelatedTerm {
  TERMID: number;
  ENGLISH: string | null;
  FRENCH: string | null;
  ARABIC: string | null;
  ENGLISHACRONYM?: string | null;
  FRENCHACRONYM?: string | null;
  ARABICACRONYM?: string | null;
}

export interface TermFormData {
  ENGLISH: string;
  FRENCH: string;
  ARABIC: string;
  ENGLISHDEFINITION: string;
  FRENCHDEFINITION: string;
  ARABICDEFINITION: string;
  ENGLISHACRONYM: string;
  FRENCHACRONYM: string;
  ARABICACRONYM: string;
  ENGLISHSOCALLED: string;
  FRENCHSOCALLED: string;
  ARABICSOCALLED: string;
  ENGLISHDEFINITIONNBR: number | null;
  FRENCHDEFINITIONNBR: number | null;
  ARABICDEFINITIONNBR: number | null;
  SYNONYMOF: number | null;
  APPENDIXID: number;
}

// ==================== APPENDIX TYPES ====================

export interface Appendix {
  APPENDIXID: number;
  ENGLISHAPPENDIX: string | null;
  FRENCHAPPENDIX: string | null;
  ARABICAPPENDIX: string | null;
  APPENDIXORDER: number;
  termCount?: number;
}

export interface AppendixWithTerms extends Appendix {
  terms: Term[];
  pagination: Pagination;
}

export interface AppendixFormData {
  ENGLISHAPPENDIX: string;
  FRENCHAPPENDIX: string;
  ARABICAPPENDIX: string;
  APPENDIXORDER: number;
}

// ==================== ATTACHMENT TYPES ====================

export interface Attachment {
  ATTACHEDID: number;
  TERMID: number;
  ENGLISHTITLE: string | null;
  FRENCHTITLE: string | null;
  ARABICTITLE: string | null;
  ENGLISHLINK: string | null;
  FRENCHLINK: string | null;
  ARABICLINK: string | null;
  WIDTH: number;
  ATTACHEDDATA?: string | null; // Keep for backward compatibility if used
  ATTACHEDTYPE?: string | null;
  TERM_ENGLISH?: string | null;
  TERM_FRENCH?: string | null;
  TERM_ARABIC?: string | null;
}

export type AttachmentType = 'image' | 'audio' | 'video' | 'pdf' | 'link' | 'file';

export interface AttachmentFormData {
  termId: number;
  type: AttachmentType;
  file?: File;
  url?: string;
}

// ==================== RELATIONSHIP TYPES ====================

export interface SeeAlsoRelation {
  TERMID: number;
  SEEALSO: number;
  TERM_ENGLISH?: string | null;
  TERM_FRENCH?: string | null;
  TERM_ARABIC?: string | null;
  SEEALSO_ENGLISH?: string | null;
  SEEALSO_FRENCH?: string | null;
  SEEALSO_ARABIC?: string | null;
}

export interface CompareToRelation {
  TERMID: number;
  COMPARETO: number;
  TERM_ENGLISH?: string | null;
  TERM_FRENCH?: string | null;
  TERM_ARABIC?: string | null;
  COMPARETO_ENGLISH?: string | null;
  COMPARETO_FRENCH?: string | null;
  COMPARETO_ARABIC?: string | null;
}

export interface SuperTopicRelation {
  SUPERTOPIC: number;
  SUBTOPIC: number;
  SUPERTOPIC_ENGLISH?: string | null;
  SUPERTOPIC_FRENCH?: string | null;
  SUPERTOPIC_ARABIC?: string | null;
  SUBTOPIC_ENGLISH?: string | null;
  SUBTOPIC_FRENCH?: string | null;
  SUBTOPIC_ARABIC?: string | null;
}

export interface SynonymInfo {
  synonyms: RelatedTerm[];
  synonymOf: RelatedTerm | null;
}

// ==================== API RESPONSE TYPES ====================

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: Pagination;
}

export interface ApiError {
  error: {
    message: string;
    status: number;
  };
}

export interface ApiSuccess {
  message: string;
}

export interface CreateResponse extends ApiSuccess {
  TERMID?: number;
  APPENDIXID?: number;
  ATTACHEDID?: number;
}

// ==================== SEARCH & BROWSE TYPES ====================

export interface SearchParams {
  q?: string;
  language?: Language;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  appendixId?: string | number;
  letter?: string;
  matchCase?: boolean;
  wholeWord?: boolean;
  searchEnglish?: boolean;
  searchFrench?: boolean;
  searchArabic?: boolean;
  includeAlsoCalled?: boolean;
  includeAcronyms?: boolean;
  includeDefinitions?: boolean;
}

export interface AdvancedSearchParams {
  english?: string;
  french?: string;
  arabic?: string;
  englishDef?: string;
  frenchDef?: string;
  arabicDef?: string;
  page?: number;
  limit?: number;
}

export interface AutocompleteParams extends SearchParams {
  limit?: number;
}

export interface BrowseLetterCount {
  letter: string;
  count: number;
}

// ==================== IMPORT/EXPORT TYPES ====================

export type ImportFormat = 'sql' | 'json' | 'xlsx';
export type ExportFormat = 'xlsx' | 'docx' | 'pdf';

export interface ImportPreview {
  success: boolean;
  summary: {
    term: number;
    appendix: number;
    attached: number;
    seealso: number;
    compareto: number;
    supertopicof: number;
  };
  preview: {
    term: Partial<Term>[];
    appendix: Partial<Appendix>[];
    attached: Partial<Attachment>[];
    seealso: Partial<SeeAlsoRelation>[];
    compareto: Partial<CompareToRelation>[];
    supertopicof: Partial<SuperTopicRelation>[];
  };
  totalRecords: number;
}

export interface ImportResult {
  success: boolean;
  message: string;
  totalInserted: number;
  importedCount?: number;
  totalErrors: number;
  results: {
    term: { inserted: number; errors: ImportError[] };
    appendix: { inserted: number; errors: ImportError[] };
    attached: { inserted: number; errors: ImportError[] };
    seealso: { inserted: number; errors: ImportError[] };
    compareto: { inserted: number; errors: ImportError[] };
    supertopicof: { inserted: number; errors: ImportError[] };
  };
}

export interface ImportError {
  data: Record<string, unknown>;
  error: string;
}

export interface DatabaseStats {
  totals?: {
    term: number;
    appendix: number;
    attached: number;
    seealso: number;
    compareto: number;
    supertopicof: number;
  };
  byAppendix?: Array<{
    name: string;
    count: number;
  }>;
  totalRecords?: number;
  totalTerms?: number;
  totalAppendixes?: number;
  totalAttachments?: number;
  totalRelations?: number;
  totalDefinitions?: number;
  totalAcronyms?: number;
  totalSynonyms?: number;
  totalSeeAlso?: number;
  totalCompareTo?: number;
  totalTopics?: number;
}

// ==================== DISPLAY SETTINGS TYPES ====================

export type Language = 'ENGLISH' | 'FRENCH' | 'ARABIC';
export type ViewMode = 'table' | 'boxes' | 'detail';

export interface FieldVisibility {
  definition: boolean;
  acronym: boolean;
  socalled: boolean;
  synonymOf: boolean;
  seeAlso: boolean;
  compareTo: boolean;
  superTopicOf: boolean;
  subTopicOf: boolean;
  attachments: boolean;
  appendix: boolean;
}

export interface LanguageSettings {
  visible: boolean;
  fields: FieldVisibility;
}

export interface DisplaySettings {
  languages: {
    ENGLISH: LanguageSettings;
    FRENCH: LanguageSettings;
    ARABIC: LanguageSettings;
  };
  fields: FieldVisibility; // Top level fields for global toggles
  viewMode: ViewMode;
  itemsPerPage: number;
  sortLanguage: Language;
}

const DEFAULT_FIELDS: FieldVisibility = {
  definition: true,
  acronym: true,
  socalled: true,
  synonymOf: true,
  seeAlso: true,
  compareTo: true,
  superTopicOf: true,
  subTopicOf: true,
  attachments: true,
  appendix: true,
};

export const DEFAULT_DISPLAY_SETTINGS: DisplaySettings = {
  languages: {
    ENGLISH: { visible: true, fields: { ...DEFAULT_FIELDS } },
    FRENCH: { visible: true, fields: { ...DEFAULT_FIELDS } },
    ARABIC: { visible: true, fields: { ...DEFAULT_FIELDS } },
  },
  fields: { ...DEFAULT_FIELDS },
  viewMode: 'table',
  itemsPerPage: 20,
  sortLanguage: 'ENGLISH',
};

// ==================== UI TYPES ====================

export interface NavItem {
  label: string;
  labelFr?: string;
  labelAr?: string;
  path: string;
  icon?: string;
}

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

export interface SelectOption {
  value: string | number;
  label: string;
  labelFr?: string;
  labelAr?: string;
}

export interface TableColumn {
  key: string;
  label: string;
  labelFr?: string;
  labelAr?: string;
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
  render?: (value: unknown, row: unknown) => React.ReactNode;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
}

export interface ToastProps {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

// ==================== ALPHABET CONSTANTS ====================

export const ENGLISH_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('');

export const FRENCH_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('');

export const ARABIC_ALPHABET = [
  'ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر',
  'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف',
  'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي',
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J',
  'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T',
  'U', 'V', 'W', 'X', 'Y', 'Z', '#'
];

export const ALPHABETS: Record<Language, string[]> = {
  ENGLISH: ENGLISH_ALPHABET,
  FRENCH: FRENCH_ALPHABET,
  ARABIC: ARABIC_ALPHABET,
};

// ==================== LANGUAGE LABELS ====================

export const LANGUAGE_LABELS: Record<Language, { en: string; fr: string; ar: string }> = {
  ENGLISH: { en: 'English', fr: 'Anglais', ar: 'الإنجليزية' },
  FRENCH: { en: 'French', fr: 'Français', ar: 'الفرنسية' },
  ARABIC: { en: 'Arabic', fr: 'Arabe', ar: 'العربية' },
};

export const FIELD_LABELS: Record<keyof FieldVisibility, { en: string; fr: string; ar: string }> = {
  definition: { en: 'Definition', fr: 'Définition', ar: 'التعريف' },
  acronym: { en: 'Acronym', fr: 'Acronyme', ar: 'الاختصار' },
  socalled: { en: 'Also Called', fr: 'Aussi appelé', ar: 'يسمى أيضا' },
  synonymOf: { en: 'Synonym Of', fr: 'Synonyme de', ar: 'مرادف لـ' },
  seeAlso: { en: 'See Also', fr: 'Voir aussi', ar: 'انظر أيضا' },
  compareTo: { en: 'Compare To', fr: 'Comparer à', ar: 'قارن مع' },
  superTopicOf: { en: 'Super Topic Of', fr: 'Sujet parent de', ar: 'موضوع رئيسي لـ' },
  subTopicOf: { en: 'Sub Topic Of', fr: 'Sous-sujet de', ar: 'موضوع فرعي لـ' },
  attachments: { en: 'Attachments', fr: 'Pièces jointes', ar: 'المرفقات' },
  appendix: { en: 'Appendix', fr: 'Annexe', ar: 'الملحق' },
};

// ==================== UTILITY TYPES ====================

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type ValueOf<T> = T[keyof T];

export interface KeyValue<T = string> {
  key: string;
  value: T;
}
