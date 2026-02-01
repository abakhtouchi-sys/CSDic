import type {
  Term,
  TermWithRelations,
  TermFormData,
  Appendix,
  AppendixWithTerms,
  AppendixFormData,
  Attachment,
  AttachmentFormData,
  SeeAlsoRelation,
  CompareToRelation,
  SuperTopicRelation,
  SynonymInfo,
  PaginatedResponse,
  SearchParams,
  AdvancedSearchParams,
  AutocompleteParams,
  BrowseLetterCount,
  ImportPreview,
  ImportResult,
  DatabaseStats,
  CreateResponse,
} from './index';

// ==================== TERM API ====================

export interface TermApi {
  getAll(params?: SearchParams): Promise<PaginatedResponse<Term>>;
  getById(id: number): Promise<TermWithRelations>;
  create(data: TermFormData): Promise<CreateResponse>;
  update(id: number, data: TermFormData): Promise<{ message: string }>;
  delete(id: number): Promise<{ message: string }>;
  autocomplete(params: AutocompleteParams): Promise<Term[]>;
  browse(params: { language?: string; appendixId?: string }): Promise<BrowseLetterCount[]>;
  advancedSearch(params: AdvancedSearchParams): Promise<PaginatedResponse<Term>>;
}

// ==================== APPENDIX API ====================

export interface AppendixApi {
  getAll(): Promise<Appendix[]>;
  getById(id: number, params?: SearchParams): Promise<AppendixWithTerms>;
  create(data: AppendixFormData): Promise<CreateResponse>;
  update(id: number, data: AppendixFormData): Promise<{ message: string }>;
  delete(id: number): Promise<{ message: string }>;
  browse(id: number, params: { language?: string }): Promise<BrowseLetterCount[]>;
}

// ==================== ATTACHMENT API ====================

export interface AttachmentApi {
  getAll(termId?: number): Promise<Attachment[]>;
  getById(id: number): Promise<Attachment>;
  create(data: AttachmentFormData): Promise<CreateResponse>;
  update(id: number, data: Partial<AttachmentFormData>): Promise<{ message: string }>;
  delete(id: number): Promise<{ message: string }>;
}

// ==================== RELATIONSHIP API ====================

export interface RelationshipApi {
  // See Also
  getSeeAlso(termId?: number): Promise<SeeAlsoRelation[]>;
  createSeeAlso(termId: number, seeAlsoId: number): Promise<{ message: string }>;
  deleteSeeAlso(termId: number, seeAlsoId: number): Promise<{ message: string }>;
  
  // Compare To
  getCompareTo(termId?: number): Promise<CompareToRelation[]>;
  createCompareTo(termId: number, compareToId: number): Promise<{ message: string }>;
  deleteCompareTo(termId: number, compareToId: number): Promise<{ message: string }>;
  
  // Super Topic Of
  getSuperTopicOf(termId?: number, asSuper?: boolean, asSub?: boolean): Promise<SuperTopicRelation[]>;
  createSuperTopicOf(superTopicId: number, subTopicId: number): Promise<{ message: string }>;
  deleteSuperTopicOf(superTopicId: number, subTopicId: number): Promise<{ message: string }>;
  
  // Synonym
  getSynonyms(termId: number): Promise<SynonymInfo>;
  setSynonymOf(termId: number, synonymOfId: number | null): Promise<{ message: string }>;
}

// ==================== IMPORT API ====================

export interface ImportApi {
  preview(file: File): Promise<ImportPreview>;
  execute(file: File, clearExisting?: boolean): Promise<ImportResult>;
  executeSqlDirect(sql: string): Promise<{ success: boolean; statementsExecuted: number; errors: Array<{ statement: string; error: string }> }>;
  getStats(): Promise<DatabaseStats>;
  downloadTemplate(format: 'json' | 'xlsx' | 'sql'): Promise<Blob>;
}

// ==================== COMBINED API ====================

export interface DictionaryApi {
  terms: TermApi;
  appendixes: AppendixApi;
  attachments: AttachmentApi;
  relationships: RelationshipApi;
  import: ImportApi;
}
