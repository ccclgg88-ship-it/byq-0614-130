import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Message, Session, AppSettings, ChatStore, DEFAULT_SETTINGS } from '@/types';
import { streamReply, generateContextSummary } from '@/services/streamReply';

function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

function getTodayString(): string {
  return new Date().toDateString();
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      sessions: {},
      currentSessionId: null,
      messages: {},
      settings: DEFAULT_SETTINGS,
      isContextDrawerOpen: false,
      isSettingsOpen: false,
      isStreaming: false,

      createSession: () => {
        const id = generateId();
        const now = Date.now();
        const session: Session = {
          id,
          title: `新对话 ${Object.keys(get().sessions).length + 1}`,
          createdAt: now,
          updatedAt: now,
          intimacy: 0,
          obedience: 0,
          contextSummary: '',
          dailyQuotaUsed: 0,
        };

        set((state) => ({
          sessions: { ...state.sessions, [id]: session },
          currentSessionId: id,
          messages: { ...state.messages, [id]: [] },
        }));

        return id;
      },

      deleteSession: (sessionId: string) => {
        set((state) => {
          const newSessions = { ...state.sessions };
          delete newSessions[sessionId];

          const newMessages = { ...state.messages };
          delete newMessages[sessionId];

          const newCurrentId = state.currentSessionId === sessionId
            ? Object.keys(newSessions)[0] || null
            : state.currentSessionId;

          return {
            sessions: newSessions,
            messages: newMessages,
            currentSessionId: newCurrentId,
          };
        });
      },

      selectSession: (sessionId: string) => {
        set({ currentSessionId: sessionId });
      },

      sendMessage: async (content: string) => {
        const state = get();
        if (state.isStreaming) return;

        let sessionId = state.currentSessionId;
        if (!sessionId) {
          sessionId = state.createSession();
        }

        const session = get().sessions[sessionId];
        if (!session) return;

        const today = getTodayString();
        const storageKey = `quota_${sessionId}_${today}`;
        let quotaUsed = parseInt(localStorage.getItem(storageKey) || '0', 10);

        if (quotaUsed >= state.settings.dailyQuota) {
          alert('今日指令配额已用完，请明天再来哦~主人♥');
          return;
        }

        const masterMessage: Message = {
          id: generateId(),
          role: 'master',
          content,
          status: 'completed',
          timestamp: Date.now(),
          sessionId,
        };

        set((state) => {
          const sessionMsgs = state.messages[sessionId] || [];
          const updatedSession = {
            ...state.sessions[sessionId],
            updatedAt: Date.now(),
            title: sessionMsgs.length === 0 ? content.slice(0, 15) + (content.length > 15 ? '...' : '') : state.sessions[sessionId].title,
          };

          return {
            isStreaming: true,
            messages: {
              ...state.messages,
              [sessionId]: [...sessionMsgs, masterMessage],
            },
            sessions: {
              ...state.sessions,
              [sessionId]: updatedSession,
            },
          };
        });

        quotaUsed += 1;
        localStorage.setItem(storageKey, quotaUsed.toString());

        set((state) => ({
          sessions: {
            ...state.sessions,
            [sessionId]: {
              ...state.sessions[sessionId],
              dailyQuotaUsed: quotaUsed,
            },
          },
        }));

        const { contextRounds, succubusSuffix, enableSuffix } = state.settings;

        const currentMessages = get().messages[sessionId] || [];
        const nonSystemMessages = currentMessages.filter((m) => m.role !== 'system');

        if (nonSystemMessages.length > contextRounds * 2) {
          const excessCount = nonSystemMessages.length - contextRounds * 2;
          const trimmedMessages = nonSystemMessages.slice(0, excessCount);
          const summaryAddition = generateContextSummary(trimmedMessages);

          set((state) => {
            const msgs = state.messages[sessionId] || [];
            const remainingMsgs = msgs.filter((m) => 
              !trimmedMessages.find((tm) => tm.id === m.id) || m.role === 'system'
            );

            let systemMsg = remainingMsgs.find((m) => m.role === 'system');
            if (systemMsg) {
              systemMsg = {
                ...systemMsg,
                content: systemMsg.content + '\n' + summaryAddition,
              };
            } else {
              systemMsg = {
                id: generateId(),
                role: 'system',
                content: summaryAddition,
                status: 'completed',
                timestamp: Date.now(),
                sessionId,
              };
            }

            const finalMsgs = [
              systemMsg,
              ...remainingMsgs.filter((m) => m.role !== 'system'),
            ];

            return {
              messages: {
                ...state.messages,
                [sessionId]: finalMsgs,
              },
            };
          });
        }

        await streamReply(
          sessionId,
          content,
          succubusSuffix,
          enableSuffix,
          {
            onStart: (msg) => {
              set((state) => ({
                messages: {
                  ...state.messages,
                  [sessionId]: [...(state.messages[sessionId] || []), msg],
                },
              }));
            },
            onToken: (msgId, token) => {
              set((state) => {
                const msgs = state.messages[sessionId] || [];
                const updatedMsgs = msgs.map((m) =>
                  m.id === msgId ? { ...m, content: m.content + token } : m
                );
                return {
                  messages: {
                    ...state.messages,
                    [sessionId]: updatedMsgs,
                  },
                };
              });
            },
            onComplete: (msgId) => {
              set((state) => {
                const msgs = state.messages[sessionId] || [];
                const updatedMsgs = msgs.map((m) =>
                  m.id === msgId ? { ...m, status: 'completed' as const } : m
                );
                return {
                  isStreaming: false,
                  messages: {
                    ...state.messages,
                    [sessionId]: updatedMsgs,
                  },
                };
              });
            },
            onError: (msgId, error) => {
              set((state) => {
                const msgs = state.messages[sessionId] || [];
                const updatedMsgs = msgs.map((m) =>
                  m.id === msgId ? { ...m, status: 'failed' as const, content: error } : m
                );
                return {
                  isStreaming: false,
                  messages: {
                    ...state.messages,
                    [sessionId]: updatedMsgs,
                  },
                };
              });
            },
            onScoreUpdate: (intimacyDelta, obedienceDelta) => {
              set((state) => {
                const session = state.sessions[sessionId];
                if (!session) return state;

                const newIntimacy = Math.min(100, Math.max(0, session.intimacy + intimacyDelta));
                const newObedience = Math.min(100, Math.max(0, session.obedience + obedienceDelta));

                return {
                  sessions: {
                    ...state.sessions,
                    [sessionId]: {
                      ...session,
                      intimacy: newIntimacy,
                      obedience: newObedience,
                    },
                  },
                };
              });
            },
          }
        );
      },

      retryMessage: (messageId: string) => {
        const state = get();
        if (state.isStreaming) return;

        const sessionId = state.currentSessionId;
        if (!sessionId) return;

        const messages = state.messages[sessionId] || [];
        const msgIndex = messages.findIndex((m) => m.id === messageId);
        if (msgIndex === -1) return;

        const failedMsg = messages[msgIndex];
        if (failedMsg.status !== 'failed') return;

        const masterMsgIndex = msgIndex - 1;
        if (masterMsgIndex < 0) return;

        const masterMsg = messages[masterMsgIndex];
        if (masterMsg.role !== 'master') return;

        set((state) => {
          const msgs = state.messages[sessionId] || [];
          const updatedMsgs = msgs.filter((m) => m.id !== messageId);
          return {
            messages: {
              ...state.messages,
              [sessionId]: updatedMsgs,
            },
          };
        });

        state.sendMessage(masterMsg.content);
      },

      toggleContextDrawer: () => {
        set((state) => ({ isContextDrawerOpen: !state.isContextDrawerOpen }));
      },

      toggleSettings: () => {
        set((state) => ({ isSettingsOpen: !state.isSettingsOpen }));
      },

      updateSettings: (settings: Partial<AppSettings>) => {
        set((state) => ({
          settings: { ...state.settings, ...settings },
        }));
      },

      saveDraft: (sessionId: string, draft: string) => {
        set((state) => ({
          sessions: {
            ...state.sessions,
            [sessionId]: {
              ...state.sessions[sessionId],
              draft,
            },
          },
        }));
      },

      loadFromStorage: () => {
      },
    }),
    {
      name: 'succubus-chat-storage',
      partialize: (state) => ({
        sessions: state.sessions,
        currentSessionId: state.currentSessionId,
        messages: state.messages,
        settings: state.settings,
      }),
    }
  )
);
