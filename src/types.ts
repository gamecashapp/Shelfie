export type BookStatus = 'Reading Now' | 'Completed' | 'To Be Read' | 'Didn\'t Finish' | 'Wishlist';
export type BookFormat = 'Physical' | 'Digital' | 'Audio';
export type BookPriority = 'Must-read' | 'Interested' | 'Maybe';
export type BookSource = 'Owned - Purchased' | 'Owned - Gift' | 'Borrowed - Library' | 'Borrowed - Friend';

export interface Book {
  id: string;
  title: string;
  author: string;
  coverUrl: string;
  status: BookStatus;
  progress: {
    current: number;
    total: number;
    unit: 'pages' | 'minutes';
  };
  ratings: {
    star: number; // 0.5 - 5.0
    spice: number; // 0 - 5
  };
  meta: {
    genre: string;
    subGenre: string;
    format: BookFormat;
    priority: BookPriority;
    source: BookSource;
    series?: {
      name: string;
      index: number;
      total: number;
    };
  };
  dates: {
    start?: string; // YYYY-MM-DD
    finish?: string; // YYYY-MM-DD
    targetFinish?: string; // YYYY-MM-DD
    returnDate?: string; // YYYY-MM-DD
    publishDate?: string; // YYYY-MM-DD
  };
  economics: {
    cost: number;
    buyUrl?: string;
  };
  notes: string;
  updatedAt?: string; // ISO 8601
  pendingSync?: boolean;
}

export type ViewState = 'dashboard' | 'library' | 'calendar' | 'habits' | 'wishlist' | 'series';

export interface ChallengeConfig {
  dailyTarget: number;
  unit: 'pages' | 'minutes';
  durationDays: number;
  startDate: string; // YYYY-MM-DD
  updatedAt?: string;
}

export interface HabitLogEntry {
  amount: number;
  updatedAt: string;
}

export interface AgendaEvent {
  id: string;
  title: string;
  dateStr: string; // YYYY-MM-DD
  description?: string;
  updatedAt?: string;
}

export interface AppState {
  books: Book[];
  events: AgendaEvent[];
  theme: 'light' | 'dark';
  driveSynced: boolean;
  habitStreak: number;
  longestStreak: number;
  habitLogs: Record<string, HabitLogEntry>; // Maps YYYY-MM-DD to log entry
  challenge: ChallengeConfig;
  habitLog?: string[]; // Legacy support
  legacyHabitLogs?: Record<string, number>; // Legacy support
  syncStatus: 'synced' | 'syncing' | 'offline' | 'error' | 'local_mode';
  lastSync?: string;
}
