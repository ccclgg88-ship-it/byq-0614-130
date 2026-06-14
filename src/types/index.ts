export type MessageRole = 'master' | 'succubus' | 'system';

export type MessageStatus = 'sending' | 'streaming' | 'completed' | 'failed';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  status: MessageStatus;
  timestamp: number;
  sessionId: string;
  isCollapsed?: boolean;
}

export interface Session {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  intimacy: number;
  obedience: number;
  contextSummary: string;
  dailyQuotaUsed: number;
  draft?: string;
}

export interface AppSettings {
  contextRounds: 5 | 10 | 20;
  succubusSuffix: string;
  dailyQuota: number;
  enableSuffix: boolean;
}

export interface ChatStore {
  sessions: Record<string, Session>;
  currentSessionId: string | null;
  messages: Record<string, Message[]>;
  settings: AppSettings;
  isContextDrawerOpen: boolean;
  isSettingsOpen: boolean;
  isStreaming: boolean;

  createSession: () => string;
  deleteSession: (sessionId: string) => void;
  selectSession: (sessionId: string) => void;
  sendMessage: (content: string) => Promise<void>;
  retryMessage: (messageId: string) => void;
  toggleContextDrawer: () => void;
  toggleSettings: () => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  saveDraft: (sessionId: string, draft: string) => void;
  loadFromStorage: () => void;
}

export const DEFAULT_SETTINGS: AppSettings = {
  contextRounds: 10,
  succubusSuffix: '~主人♥',
  dailyQuota: 50,
  enableSuffix: true,
};

export const OBEDIENCE_KEYWORDS: Record<string, number> = {
  '遵命': 5,
  '好的': 2,
  '主人': 3,
  '服从': 8,
  '立刻': 4,
  '马上': 3,
  '是，主人': 10,
  '绝对': 6,
  '愿意': 5,
  '全心全意': 8,
};

export const INTIMACY_KEYWORDS: Record<string, number> = {
  '喜欢': 5,
  '爱': 8,
  '想念': 6,
  '抱抱': 4,
  '亲亲': 6,
  '主人': 2,
  '可爱': 3,
  '温柔': 4,
  '陪伴': 5,
  '永远': 7,
};
