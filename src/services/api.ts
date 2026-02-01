import axios, { AxiosInstance, AxiosError } from 'axios';
import type {
  Term,
  TermWithRelations,
  TermFormData,
  Appendix,
  AppendixWithTerms,
  AppendixFormData,
  Attachment,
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
} from '@/types';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Error handler
const handleError = (error: AxiosError): never => {
  if (error.response) {
    const message = (error.response.data as { error?: { message?: string } })?.error?.message
      || 'An error occurred';
    throw new Error(message);
  } else if (error.request) {
    throw new Error('No response from server. Please check your connection.');
  } else {
    throw new Error(error.message || 'An error occurred');
  }
};

// ==================== TERM API ====================

export const termApi = {
  async getAll(params: SearchParams = {}): Promise<PaginatedResponse<Term>> {
    try {
      const response = await apiClient.get('/terms', { params });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async getById(id: number): Promise<TermWithRelations> {
    try {
      const response = await apiClient.get(`/terms/${id}`);
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async exportAll(params: SearchParams = {}): Promise<TermWithRelations[]> {
    try {
      const response = await apiClient.get('/terms/export', { params });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async create(data: TermFormData): Promise<CreateResponse> {
    try {
      const response = await apiClient.post('/terms', data);
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async update(id: number, data: Partial<TermFormData>): Promise<{ message: string }> {
    try {
      const response = await apiClient.put(`/terms/${id}`, data);
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async delete(id: number): Promise<{ message: string }> {
    try {
      const response = await apiClient.delete(`/terms/${id}`);
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async autocomplete(params: AutocompleteParams): Promise<Term[]> {
    try {
      const response = await apiClient.get('/terms/autocomplete', { params });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async browse(params: { language?: string; appendixId?: string }): Promise<BrowseLetterCount[]> {
    try {
      const response = await apiClient.get('/terms/browse', { params });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async advancedSearch(params: AdvancedSearchParams): Promise<PaginatedResponse<Term>> {
    try {
      const response = await apiClient.get('/terms/search/advanced', { params });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },
};

// ==================== APPENDIX API ====================

export const appendixApi = {
  async getAll(): Promise<Appendix[]> {
    try {
      const response = await apiClient.get('/appendixes');
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async getById(id: number, params: SearchParams = {}): Promise<AppendixWithTerms> {
    try {
      const response = await apiClient.get(`/appendixes/${id}`, { params });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async create(data: AppendixFormData): Promise<CreateResponse> {
    try {
      const response = await apiClient.post('/appendixes', data);
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async update(id: number, data: Partial<AppendixFormData>): Promise<{ message: string }> {
    try {
      const response = await apiClient.put(`/appendixes/${id}`, data);
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async delete(id: number): Promise<{ message: string }> {
    try {
      const response = await apiClient.delete(`/appendixes/${id}`);
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async browse(id: number, params: { language?: string }): Promise<BrowseLetterCount[]> {
    try {
      const response = await apiClient.get(`/appendixes/${id}/browse`, { params });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },
};

// ==================== ATTACHMENT API ====================

export const attachmentApi = {
  async getAll(termId?: number): Promise<Attachment[]> {
    try {
      const params = termId ? { termId } : {};
      const response = await apiClient.get('/attachments', { params });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async getById(id: number): Promise<Attachment> {
    try {
      const response = await apiClient.get(`/attachments/${id}`);
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async create(termId: number, file?: File, url?: string, type?: string): Promise<CreateResponse> {
    try {
      const formData = new FormData();
      formData.append('termId', termId.toString());
      if (file) {
        formData.append('file', file);
      }
      if (url) {
        formData.append('url', url);
      }
      if (type) {
        formData.append('type', type);
      }

      const response = await apiClient.post('/attachments', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async delete(id: number): Promise<{ message: string }> {
    try {
      const response = await apiClient.delete(`/attachments/${id}`);
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },
};

// ==================== RELATIONSHIP API ====================

export const relationshipApi = {
  // See Also
  async getSeeAlso(termId?: number): Promise<SeeAlsoRelation[]> {
    try {
      const params = termId ? { termId } : {};
      const response = await apiClient.get('/relationships/seealso', { params });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async createSeeAlso(termId: number, seeAlsoId: number): Promise<{ message: string }> {
    try {
      const response = await apiClient.post('/relationships/seealso', { termId, seeAlsoId });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async deleteSeeAlso(termId: number, seeAlsoId: number): Promise<{ message: string }> {
    try {
      const response = await apiClient.delete('/relationships/seealso', {
        data: { termId, seeAlsoId },
      });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  // Compare To
  async getCompareTo(termId?: number): Promise<CompareToRelation[]> {
    try {
      const params = termId ? { termId } : {};
      const response = await apiClient.get('/relationships/compareto', { params });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async createCompareTo(termId: number, compareToId: number): Promise<{ message: string }> {
    try {
      const response = await apiClient.post('/relationships/compareto', { termId, compareToId });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async deleteCompareTo(termId: number, compareToId: number): Promise<{ message: string }> {
    try {
      const response = await apiClient.delete('/relationships/compareto', {
        data: { termId, compareToId },
      });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  // Super Topic Of
  async getSuperTopicOf(
    termId?: number,
    asSuper?: boolean,
    asSub?: boolean
  ): Promise<SuperTopicRelation[]> {
    try {
      const params: Record<string, unknown> = {};
      if (termId) params.termId = termId;
      if (asSuper !== undefined) params.asSuper = asSuper;
      if (asSub !== undefined) params.asSub = asSub;
      const response = await apiClient.get('/relationships/supertopicof', { params });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async createSuperTopicOf(superTopicId: number, subTopicId: number): Promise<{ message: string }> {
    try {
      const response = await apiClient.post('/relationships/supertopicof', {
        superTopicId,
        subTopicId,
      });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async deleteSuperTopicOf(superTopicId: number, subTopicId: number): Promise<{ message: string }> {
    try {
      const response = await apiClient.delete('/relationships/supertopicof', {
        data: { superTopicId, subTopicId },
      });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  // Synonyms
  async getSynonyms(termId: number): Promise<SynonymInfo> {
    try {
      const response = await apiClient.get(`/relationships/synonyms/${termId}`);
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async setSynonymOf(termId: number, synonymOfId: number | null): Promise<{ message: string }> {
    try {
      const response = await apiClient.put(`/relationships/synonyms/${termId}`, { synonymOfId });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },
};

// ==================== IMPORT API ====================

export const importApi = {
  async preview(file: File): Promise<ImportPreview> {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await apiClient.post('/import/preview', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async execute(file: File, clearExisting: boolean = false): Promise<ImportResult> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('clearExisting', clearExisting.toString());

      const response = await apiClient.post('/import/json', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async executeSqlDirect(sql: string): Promise<{
    success: boolean;
    statementsExecuted: number;
    errors: Array<{ statement: string; error: string }>;
  }> {
    try {
      const response = await apiClient.post('/import/sql-direct', { sql });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async getStats(): Promise<DatabaseStats> {
    try {
      const response = await apiClient.get('/import/stats');
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },

  async downloadTemplate(format: 'json' | 'xlsx' | 'sql'): Promise<Blob> {
    try {
      const response = await apiClient.get(`/import/template/${format}`, {
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },
};

// ==================== EXPORT API ====================

export const exportApi = {
  async getJsonExport(): Promise<any[]> {
    try {
      const response = await apiClient.get('/export/json');
      return response.data;
    } catch (error) {
      throw handleError(error as AxiosError);
    }
  },
};

// ==================== COMBINED API EXPORT ====================

export const api = {
  terms: termApi,
  appendixes: appendixApi,
  attachments: attachmentApi,
  relationships: relationshipApi,
  import: importApi,
  export: exportApi,
};

export default api;
