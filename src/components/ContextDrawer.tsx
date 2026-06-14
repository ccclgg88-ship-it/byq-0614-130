import { useChatStore } from '@/store/chatStore';
import { X, ScrollText, Clock, Heart, Shield } from 'lucide-react';
import { generateSummary } from '@/services/streamReply';
import { cn } from '@/lib/utils';

interface ContextDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ContextDrawer({ isOpen, onClose }: ContextDrawerProps) {
  const { currentSessionId, sessions, messages, settings } = useChatStore();
  
  const session = currentSessionId ? sessions[currentSessionId] : null;
  const sessionMessages = currentSessionId ? messages[currentSessionId] || [] : [];
  const nonSystemMessages = sessionMessages.filter((m) => m.role !== 'system');
  const systemMessage = sessionMessages.find((m) => m.role === 'system');

  const recentMessages = nonSystemMessages.slice(-settings.contextRounds * 2);
  const summary = generateSummary(recentMessages);

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 bg-black/30 z-40 transition-opacity duration-300',
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={onClose}
      />

      <div
        className={cn(
          'fixed right-0 top-0 h-full w-80 bg-gradient-to-b from-purple-50 to-pink-50 border-l border-purple-200/50 z-50 transform transition-transform duration-300 shadow-xl',
          isOpen ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <div className="flex items-center justify-between p-4 border-b border-purple-200/50">
          <div className="flex items-center gap-2">
            <ScrollText className="text-purple-500" size={20} />
            <h2 className="font-bold text-purple-900">上下文记忆</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-purple-100 rounded-lg transition-colors text-purple-500"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-4 space-y-4 overflow-y-auto h-[calc(100%-64px)]">
          {session && (
            <div className="bg-white rounded-xl p-4 shadow-sm border border-purple-100">
              <h3 className="font-semibold text-purple-800 mb-3 flex items-center gap-2">
                <Heart size={16} className="text-pink-500" />
                会话状态
              </h3>
              
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-purple-600">亲密度</span>
                    <span className="font-medium text-pink-500">{session.intimacy}/100</span>
                  </div>
                  <div className="h-2 bg-purple-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-pink-400 to-pink-500 transition-all duration-500"
                      style={{ width: `${session.intimacy}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-purple-600">服从度</span>
                    <span className="font-medium text-purple-500">{session.obedience}/100</span>
                  </div>
                  <div className="h-2 bg-purple-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-400 to-purple-500 transition-all duration-500"
                      style={{ width: `${session.obedience}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-purple-100">
                <div className="flex items-center gap-2">
                  <Clock size={14} className="text-purple-400" />
                  <span className="text-xs text-purple-500">
                    今日指令：{session.dailyQuotaUsed}/{settings.dailyQuota}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl p-4 shadow-sm border border-purple-100">
            <h3 className="font-semibold text-purple-800 mb-3 flex items-center gap-2">
              <Shield size={16} className="text-purple-500" />
              历史摘要
            </h3>
            
            {systemMessage?.content ? (
              <div className="text-sm text-purple-600 bg-purple-50 rounded-lg p-3 whitespace-pre-wrap">
                {systemMessage.content}
              </div>
            ) : (
              <p className="text-sm text-purple-400 italic">暂无历史摘要</p>
            )}
            
            <p className="text-xs text-purple-400 mt-2">
              当对话超出 {settings.contextRounds} 轮时，最早的消息会被摘要保存
            </p>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm border border-purple-100">
            <h3 className="font-semibold text-purple-800 mb-3 flex items-center gap-2">
              <ScrollText size={16} className="text-purple-500" />
              最近 {settings.contextRounds} 轮对话
            </h3>
            
            {recentMessages.length > 0 ? (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {recentMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      'text-sm p-2 rounded-lg',
                      msg.role === 'master'
                        ? 'bg-blue-50 text-blue-700 ml-4'
                        : 'bg-pink-50 text-pink-700 mr-4'
                    )}
                  >
                    <div className="text-xs font-medium mb-1">
                      {msg.role === 'master' ? '主人' : '魅魔'}
                    </div>
                    <p className="line-clamp-2">
                      {msg.content.length > 60 ? msg.content.slice(0, 60) + '...' : msg.content}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-purple-400 italic">暂无对话记录</p>
            )}
          </div>

          <div className="bg-gradient-to-r from-pink-100 to-purple-100 rounded-xl p-4">
            <h3 className="font-semibold text-purple-800 mb-2">💡 小提示</h3>
            <p className="text-sm text-purple-600">
              多和魅魔说说话可以增加亲密度哦~ 说出关键词「喜欢」「爱」「抱抱」等会有惊喜~
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
