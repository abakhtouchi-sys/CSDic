import type { ReactNode, HTMLAttributes, ButtonHTMLAttributes, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import type { Language, ViewMode, Term, Appendix, DisplaySettings, BrowseLetterCount } from './index';

// ==================== COMMON COMPONENT PROPS ====================

export interface BaseProps {
  className?: string;
  children?: ReactNode;
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, BaseProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftElement?: ReactNode;
  rightElement?: ReactNode;
  isRtl?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options: Array<{ value: string | number; label: string }>;
  placeholder?: string;
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  isRtl?: boolean;
}

export interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

// ==================== LAYOUT COMPONENT PROPS ====================

export interface CardProps extends HTMLAttributes<HTMLDivElement>, BaseProps {
  title?: string;
  subtitle?: string;
  headerAction?: ReactNode;
  footer?: ReactNode;
  noPadding?: boolean;
}

export interface ContainerProps extends BaseProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

export interface GridProps extends BaseProps {
  cols?: 1 | 2 | 3 | 4 | 5 | 6;
  gap?: 'sm' | 'md' | 'lg';
}

// ==================== NAVIGATION PROPS ====================

export interface HeaderProps {
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
}

export interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  appendixes: Appendix[];
}

export interface BreadcrumbProps {
  items: Array<{ label: string; path?: string }>;
}

// ==================== SEARCH COMPONENT PROPS ====================

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: (value: string) => void;
  placeholder?: string;
  language?: Language;
  showAutocomplete?: boolean;
  autocompleteSuggestions?: Term[];
  onSuggestionSelect?: (term: Term) => void;
  isLoading?: boolean;
}

export interface AdvancedSearchProps {
  onSearch: (params: Record<string, string>) => void;
  isLoading?: boolean;
}

export interface AlphabetBarProps {
  letters: BrowseLetterCount[];
  selectedLetter: string | null;
  onLetterSelect: (letter: string | null) => void;
  language: Language;
}

// ==================== TERM COMPONENT PROPS ====================

export interface TermCardProps {
  term: Term;
  displaySettings: DisplaySettings;
  onClick?: () => void;
  isSelected?: boolean;
}

export interface TermDetailProps {
  termId: number;
  displaySettings: DisplaySettings;
  onClose?: () => void;
}

export interface TermTableProps {
  terms: Term[];
  displaySettings: DisplaySettings;
  onTermClick?: (term: Term) => void;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  onSort?: (column: string) => void;
}

export interface TermListProps {
  terms: Term[];
  displaySettings: DisplaySettings;
  viewMode: ViewMode;
  onTermClick?: (term: Term) => void;
}

export interface TermFormProps {
  initialData?: Partial<Term>;
  onSubmit: (data: Record<string, unknown>) => void;
  onCancel: () => void;
  isLoading?: boolean;
  appendixes: Appendix[];
}

// ==================== DISPLAY TOGGLE PROPS ====================

export interface DisplayToggleProps {
  settings: DisplaySettings;
  onSettingsChange: (settings: DisplaySettings) => void;
}

export interface LanguageToggleProps {
  languages: Record<Language, boolean>;
  onChange: (languages: Record<Language, boolean>) => void;
}

export interface FieldToggleProps {
  fields: Record<string, boolean>;
  onChange: (fields: Record<string, boolean>) => void;
}

export interface ViewModeToggleProps {
  mode: ViewMode;
  onChange: (mode: ViewMode) => void;
}

// ==================== PAGINATION PROPS ====================

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  itemsPerPage?: number;
  onItemsPerPageChange?: (count: number) => void;
  totalItems?: number;
  showItemsPerPage?: boolean;
}

// ==================== ADMIN COMPONENT PROPS ====================

export interface AdminTableProps<T> {
  data: T[];
  columns: Array<{
    key: string;
    label: string;
    render?: (value: unknown, row: T) => ReactNode;
  }>;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  isLoading?: boolean;
}

export interface ImportFormProps {
  onImportComplete: () => void;
}

export interface RelationshipManagerProps {
  termId: number;
  type: 'seealso' | 'compareto' | 'supertopicof';
  onUpdate: () => void;
}

// ==================== EXPORT COMPONENT PROPS ====================

export interface ExportButtonProps {
  terms: Term[];
  format: 'xlsx' | 'docx' | 'pdf';
  filename?: string;
  displaySettings?: DisplaySettings;
}

export interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  terms: Term[];
  displaySettings: DisplaySettings;
}

// ==================== MODAL & DIALOG PROPS ====================

export interface ModalProps extends BaseProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  showCloseButton?: boolean;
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
  isLoading?: boolean;
}

export interface ToastContainerProps {
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
}

// ==================== LOADING & ERROR PROPS ====================

export interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: string;
}

export interface LoadingOverlayProps extends BaseProps {
  isLoading: boolean;
  message?: string;
}

export interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}
