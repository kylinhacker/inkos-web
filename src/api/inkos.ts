import axios from 'axios';
import type {
  ApiResponse,
  BookConfig,
  ChapterMeta,
  WriteResult,
  AnalyticsData,
  RadarResult,
  RadarHistoryItem,
  StyleProfile,
  DetectionResult,
  DetectionStats,
  ProjectStatus,
  ConfigData,
  ModelConfig,
  DoctorResult,
} from '../types/inkos';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 600000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const api = {
  async getStatus(): Promise<ApiResponse<ProjectStatus>> {
    const response = await apiClient.get('/status');
    return response.data;
  },

  async setWorkDir(workPath: string): Promise<ApiResponse<{ workDir: string }>> {
    const response = await apiClient.post('/work-dir', { path: workPath });
    return response.data;
  },

  async getWorkDir(): Promise<ApiResponse<{ workDir: string }>> {
    const response = await apiClient.get('/work-dir');
    return response.data;
  },

  async getBooks(): Promise<ApiResponse<BookConfig[]>> {
    const response = await apiClient.get('/books');
    return response.data;
  },

  async getBook(id: string): Promise<ApiResponse<{ book: BookConfig; chapters: ChapterMeta[] }>> {
    const response = await apiClient.get(`/books/${id}`);
    return response.data;
  },

  async deleteBook(id: string): Promise<ApiResponse<{ deleted: boolean }>> {
    const response = await apiClient.delete(`/books/${id}`);
    return response.data;
  },

  async getChapter(bookId: string, chapterNumber: number): Promise<ApiResponse<{ content: string }>> {
    const response = await apiClient.get(`/books/${bookId}/chapter/${chapterNumber}`);
    return response.data;
  },

  async saveChapter(bookId: string, chapterNumber: number, content: string): Promise<ApiResponse<{ path: string }>> {
    const response = await apiClient.put(`/books/${bookId}/chapter/${chapterNumber}`, { content });
    return response.data;
  },

  async readFile(filePath: string): Promise<ApiResponse<{ content: string }>> {
    const response = await apiClient.post('/read-file', { path: filePath });
    return response.data;
  },

  async createBook(data: {
    title: string;
    genre: string;
    platform: string;
    chapterWords: number;
    targetChapters: number;
    brief?: string;
  }): Promise<ApiResponse<BookConfig>> {
    const response = await apiClient.post('/books', data, { timeout: 900000 });
    return response.data;
  },

  async updateBook(
    id: string,
    data: {
      chapterWords?: number;
      targetChapters?: number;
      status?: string;
    }
  ): Promise<ApiResponse<BookConfig>> {
    const response = await apiClient.patch(`/books/${id}`, data);
    return response.data;
  },

  async writeNext(
    bookId: string,
    params: { count?: number; words?: number; context?: string; quiet?: boolean }
  ): Promise<ApiResponse<WriteResult | WriteResult[]>> {
    const response = await apiClient.post(`/books/${bookId}/write`, params, { timeout: 600000 });
    return response.data;
  },

  async rewriteChapter(
    bookId: string,
    chapter: number,
    params?: { force?: boolean; words?: number }
  ): Promise<ApiResponse<WriteResult>> {
    const response = await apiClient.post(`/books/${bookId}/rewrite`, { chapter, ...params }, { timeout: 5000 });
    return response.data;
  },

  async draftChapter(
    bookId: string,
    params?: { words?: number; quiet?: boolean }
  ): Promise<ApiResponse<WriteResult>> {
    const response = await apiClient.post(`/books/${bookId}/draft`, params);
    return response.data;
  },

  async getReviewList(bookId?: string): Promise<ApiResponse<ChapterMeta[]>> {
    const url = bookId ? `/review?bookId=${bookId}` : '/review';
    const response = await apiClient.get(url);
    return response.data;
  },

  async approveChapter(bookId: string, chapter: number): Promise<ApiResponse<{ success: boolean }>> {
    const response = await apiClient.post('/review/approve', { bookId, chapter });
    return response.data;
  },

  async approveAll(bookId?: string): Promise<ApiResponse<{ count: number }>> {
    const response = await apiClient.post('/review/approve-all', { bookId });
    return response.data;
  },

  async rejectChapter(
    bookId: string,
    chapter: number,
    reason: string
  ): Promise<ApiResponse<{ success: boolean }>> {
    const response = await apiClient.post('/review/reject', { bookId, chapter, reason });
    return response.data;
  },

  async auditChapter(
    bookId: string,
    chapter?: number
  ): Promise<ApiResponse<{ passed: boolean; issues: string[] }>> {
    const response = await apiClient.get(`/books/${bookId}/audit`, { params: { chapter } });
    return response.data;
  },

  async reviseChapter(
    bookId: string,
    chapter: number,
    mode?: string
  ): Promise<ApiResponse<{ revised: boolean; issuesFixed: number }>> {
    const response = await apiClient.post(`/books/${bookId}/revise`, { chapter, mode });
    return response.data;
  },

  async exportBook(
    bookId: string,
    params: {
      format: 'txt' | 'md' | 'epub';
      output?: string;
      approvedOnly?: boolean;
    }
  ): Promise<ApiResponse<{ path: string; wordCount: number }>> {
    const response = await apiClient.post(`/books/${bookId}/export`, params);
    return response.data;
  },

  async importChapters(params: {
    bookId: string;
    from: string;
    split?: string;
    resumeFrom?: number;
  }): Promise<ApiResponse<{ importedChapters: number }>> {
    const response = await apiClient.post('/import/chapters', params);
    return response.data;
  },

  async importCanon(params: {
    targetBookId: string;
    from: string;
  }): Promise<ApiResponse<string>> {
    const response = await apiClient.post('/import/canon', params);
    return response.data;
  },

  async analyzeStyle(file: string): Promise<ApiResponse<StyleProfile>> {
    const response = await apiClient.post('/style/analyze', { file });
    return response.data;
  },

  async importStyle(params: {
    file: string;
    bookId?: string;
    name?: string;
  }): Promise<ApiResponse<string>> {
    const response = await apiClient.post('/style/import', params);
    return response.data;
  },

  async detectChapter(
    bookId: string,
    chapter?: number
  ): Promise<ApiResponse<DetectionResult>> {
    const response = await apiClient.get(`/books/${bookId}/detect`, { params: { chapter } });
    return response.data;
  },

  async detectAll(bookId: string): Promise<ApiResponse<DetectionResult[]>> {
    const response = await apiClient.post(`/books/${bookId}/detect-all`);
    return response.data;
  },

  async getDetectStats(bookId: string): Promise<ApiResponse<DetectionStats>> {
    const response = await apiClient.get(`/books/${bookId}/detect-stats`);
    return response.data;
  },

  async getAnalytics(bookId: string): Promise<ApiResponse<AnalyticsData>> {
    const response = await apiClient.get(`/books/${bookId}/analytics`);
    return response.data;
  },

  async radarScan(): Promise<ApiResponse<RadarResult>> {
    const response = await apiClient.post('/radar/scan');
    return response.data;
  },

  async getRadarHistory(): Promise<ApiResponse<RadarHistoryItem[]>> {
    const response = await apiClient.get('/radar/history');
    return response.data;
  },

  async getRadarRecord(fileName: string): Promise<ApiResponse<RadarResult>> {
    const response = await apiClient.get(`/radar/${fileName}`);
    return response.data;
  },

  async getGenres(): Promise<ApiResponse<string[]>> {
    const response = await apiClient.get('/genres');
    return response.data;
  },

  async getGenre(id: string): Promise<ApiResponse<{ content: string }>> {
    const response = await apiClient.get(`/genres/${id}`);
    return response.data;
  },

  async saveGenre(id: string, content: string): Promise<ApiResponse<{ path: string }>> {
    const response = await apiClient.put(`/genres/${id}`, { content });
    return response.data;
  },

  async createGenre(params: { name: string; from?: string }): Promise<ApiResponse<{ success: boolean }>> {
    const response = await apiClient.post('/genres', params);
    return response.data;
  },

  async initProject(params: {
    name?: string;
    path?: string;
    createExample?: boolean;
    llmConfig?: {
      provider?: string;
      baseUrl?: string;
      apiKey?: string;
      model?: string;
      temperature?: number;
      maxTokens?: number;
      thinkingBudget?: number;
    };
  }): Promise<ApiResponse<{ success: boolean; path: string }>> {
    const response = await apiClient.post('/init', params);
    return response.data;
  },

  async doctor(): Promise<ApiResponse<DoctorResult>> {
    const response = await apiClient.get('/doctor');
    return response.data;
  },

  async getConfig(): Promise<ApiResponse<ConfigData>> {
    const response = await apiClient.get('/config/show');
    return response.data;
  },

  async getGlobalConfig(): Promise<ApiResponse<ConfigData>> {
    const response = await apiClient.get('/config/show-global');
    return response.data;
  },

  async getModels(): Promise<ApiResponse<ModelConfig[]>> {
    const response = await apiClient.get('/config/models');
    return response.data;
  },

  async setConfig(key: string, value: string): Promise<ApiResponse<{ success: boolean }>> {
    const response = await apiClient.post('/config/set', { key, value });
    return response.data;
  },

  async setGlobalConfig(params: {
    provider?: string;
    baseUrl?: string;
    apiKey?: string;
    model?: string;
  }): Promise<ApiResponse<{ success: boolean }>> {
    const response = await apiClient.post('/config/set-global', params);
    return response.data;
  },

  async setModel(params: {
    agent: string;
    model: string;
    provider?: string;
    baseUrl?: string;
    apiKeyEnv?: string;
  }): Promise<ApiResponse<{ success: boolean }>> {
    const response = await apiClient.post('/config/set-model', params);
    return response.data;
  },

  async removeModel(agent: string): Promise<ApiResponse<{ success: boolean }>> {
    const response = await apiClient.delete(`/config/remove-model`, { data: { agent } });
    return response.data;
  },

  async getProjectEnv(): Promise<ApiResponse<Record<string, string>>> {
    const response = await apiClient.get('/config/project-env');
    return response.data;
  },

  async setProjectEnv(envVars: Record<string, string>): Promise<ApiResponse<{ success: boolean }>> {
    const response = await apiClient.post('/config/project-env', envVars);
    return response.data;
  },

  async startDaemon(quiet?: boolean): Promise<ApiResponse<string>> {
    const response = await apiClient.post('/daemon/up', { quiet });
    return response.data;
  },

  async stopDaemon(): Promise<ApiResponse<string>> {
    const response = await apiClient.post('/daemon/down');
    return response.data;
  },

  async runAgent(instruction: string): Promise<ApiResponse<{ result: string; actions: string[] }>> {
    const response = await apiClient.post('/agent', { instruction });
    return response.data;
  },

  async getVersion(): Promise<ApiResponse<string>> {
    const response = await apiClient.get('/version');
    return response.data;
  },

  async updateInkos(): Promise<ApiResponse<string>> {
    const response = await apiClient.post('/update');
    return response.data;
  },

  async getTruthFiles(bookId: string): Promise<ApiResponse<{ name: string; path: string; size: number; mtime: string }[]>> {
    const response = await apiClient.get(`/books/${bookId}/truth-files`);
    return response.data;
  },

  async getTruthFile(bookId: string, fileName: string): Promise<ApiResponse<{ content: string; path: string }>> {
    const response = await apiClient.get(`/books/${bookId}/truth-file`, { params: { file: fileName } });
    return response.data;
  },

  async saveTruthFile(bookId: string, fileName: string, content: string): Promise<ApiResponse<{ path: string }>> {
    const response = await apiClient.put(`/books/${bookId}/truth-file`, { file: fileName, content });
    return response.data;
  },
};

export default api;
