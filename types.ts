
export interface WordData {
  id: string;
  english: string;
  chinese: string;
  pos: string[];
  example?: string;
  exampleChinese?: string;
  audioUrl?: string;
  audioData?: string;
  mnemonic?: string;
  level: number;
  nextReview: number;
  wrongCount: number;
  lastStudied?: number;
}

export type AppView = 'dashboard' | 'add' | 'study' | 'quiz_combined' | 'mistakes' | 'stats';

export interface UserStats {
  xp: number;
  streak: number;
  lastActive: number;
  totalLearned: number;
  masteredCount: number;
}
