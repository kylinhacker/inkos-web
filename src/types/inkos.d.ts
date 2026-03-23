export interface BookConfig {
  id: string;
  title: string;
  platform: Platform;
  genre: Genre;
  status: BookStatus;
  targetChapters: number;
  chapterWordCount: number;
  createdAt: string;
  updatedAt: string;
}

export type Platform = 'tomato' | 'qidian' | 'custom';
export type Genre = 'xuanhuan' | 'xianxia' | 'urban' | 'horror' | 'other';
export type BookStatus = 'outlining' | 'active' | 'paused' | 'completed';

export interface ChapterMeta {
  number: number;
  title: string;
  status: ChapterStatus;
  wordCount: number;
  auditIssues: string[];
  reviewNote?: string;
  createdAt: string;
  updatedAt: string;
}

export type ChapterStatus =
  | 'drafted'
  | 'drafting'
  | 'card-generated'
  | 'ready-for-review'
  | 'approved'
  | 'audit-failed'
  | 'rejected'
  | 'published';

export interface WriteResult {
  bookId: string;
  chapterNumber: number;
  title: string;
  wordCount: number;
  status: ChapterStatus;
  auditResult: {
    passed: boolean;
    summary: string;
    issues: AuditIssue[];
  };
  revised: boolean;
  filePath: string;
}

export interface AuditIssue {
  severity: 'critical' | 'warning' | 'info';
  category: string;
  description: string;
  suggestion?: string;
}

export interface AnalyticsData {
  bookId: string;
  totalChapters: number;
  totalWords: number;
  avgWordsPerChapter: number;
  auditPassRate: number;
  topIssueCategories: Array<{ category: string; count: number }>;
  chaptersWithMostIssues: Array<{ chapter: number; issueCount: number }>;
  statusDistribution: Record<string, number>;
  tokenStats?: {
    totalPromptTokens: number;
    totalCompletionTokens: number;
    totalTokens: number;
    avgTokensPerChapter: number;
    recentTrend: Array<{ chapter: number; totalTokens: number }>;
  };
}

export interface RadarResult {
  marketSummary: string;
  recommendations: RadarRecommendation[];
  savedTo: string;
}

export interface RadarHistoryItem {
  fileName: string;
  filePath: string;
  scannedAt: string;
  createdAt: string;
  marketSummary: string;
  recommendationCount: number;
}

export interface RadarRecommendation {
  platform: string;
  genre: string;
  concept: string;
  reasoning: string;
  confidence: number;
  benchmarkTitles: string[];
}

export interface StyleProfile {
  sourceName: string;
  avgSentenceLength: number;
  sentenceLengthStdDev: number;
  avgParagraphLength: number;
  paragraphLengthRange: { min: number; max: number };
  vocabularyDiversity: number;
  topPatterns: string[];
  rhetoricalFeatures: string[];
}

export interface DetectionResult {
  chapterNumber: number;
  detection: {
    score: number;
    provider: string;
  };
  passed: boolean;
}

export interface DetectionStats {
  totalDetections: number;
  totalRewrites: number;
  avgOriginalScore: number;
  avgFinalScore: number;
  avgScoreReduction: number;
  passRate: number;
  chapterBreakdown: Array<{
    chapterNumber: number;
    originalScore: number;
    finalScore: number;
    rewriteAttempts: number;
  }>;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
  stdout: string;
}

export interface ApiError {
  success: false;
  error: string;
  stderr: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

export interface ProjectStatus {
  projectName: string;
  projectPath: string;
  books: BookConfig[];
  totalChapters: number;
  totalWords: number;
  pendingReviews: number;
}

export interface ConfigData {
  llm?: {
    provider?: string;
    model?: string;
    baseUrl?: string;
    temperature?: number;
    maxTokens?: number;
  };
  notification?: {
    telegram?: { enabled: boolean; chatId?: string };
    feishu?: { enabled: boolean; webhook?: string };
    wechatWork?: { enabled: boolean; webhook?: string };
  };
}

export interface ModelConfig {
  agent: string;
  model: string;
  provider?: string;
  baseUrl?: string;
  apiKeyEnv?: string;
}

export interface DoctorResult {
  inkosVersion: string;
  nodeVersion: string;
  platform: string;
  configValid: boolean;
  apiConnected: boolean;
  issues: string[];
}
