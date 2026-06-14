import { useChatStore } from '@/store/chatStore';
import { Heart, Shield, Menu, Settings as SettingsIcon, ScrollText } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatHeaderProps {
  onToggleSidebar?: () => void;
}

export default function ChatHeader({ onToggleSidebar }: ChatHeaderProps) {
  const { currentSessionId, sessions, toggleContextDrawer, toggleSettings, isStreaming } = useChatStore();

  const session = currentSessionId ? sessions[currentSessionId] : null;

  const getObedienceLevel = (value: number): { label: string; color: string } => {
    if (value >= 80) return { label: '绝对服从', color: 'from-purple-500 to-pink-500' };
    if (value >= 60) return { label: '忠诚', color: 'from-blue-400 to-purple-500' };
    if (value >= 40) return { label: '顺从', color: 'from-green-400 to-blue-500' };
    if (value >= 20) return { label: '乖巧', color: 'from-yellow-400 to-orange-400' };
    return { label: '初识', color: 'from-gray-400 to-gray-500' };
  };

  const obedienceLevel = session ? getObedienceLevel(session.obedience) : null;

  return (
    <div className="h-16 px-4 border-b border-purple-100 bg-white/80 backdrop-blur-sm flex items-center justify-between">
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="p-2 hover:bg-purple-100 rounded-lg transition-colors text-purple-600 md:hidden"
          >
            <Menu size={20} />
          </button>
        )}
        
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center">
            <span className="text-white text-lg">😈</span>
          </div>
          <div>
            <h2 className="font-bold text-purple-900">
              {session?.title || '新对话'}
            </h2>
            <p className="text-xs text-purple-400">
              {isStreaming ? '正在输入...' : '在线'}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {session && (
          <>
            <div className="hidden sm:flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Heart size={16} className="text-pink-500 fill-pink-500" />
                <div className="w-24 h-2 bg-purple-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-pink-400 to-pink-500 transition-all duration-500"
                    style={{ width: `${session.intimacy}%` }}
                  />
                </div>
                <span className="text-xs font-medium text-pink-500 w-8">
                  {session.intimacy}
                </span>
              </div>
            </div>

            {obedienceLevel && (
              <div className={cn(
                'px-3 py-1 rounded-full text-xs font-medium text-white bg-gradient-to-r',
                obedienceLevel.color
              )}>
                <div className="flex items-center gap-1">
                  <Shield size={12} />
                  <span>{obedienceLevel.label}</span>
                </div>
              </div>
            )}
          </>
        )}

        <div className="flex items-center gap-1">
          <button
            onClick={toggleContextDrawer}
            className="p-2 hover:bg-purple-100 rounded-lg transition-colors text-purple-600"
            title="上下文记忆"
          >
            <ScrollText size={20} />
          </button>
          
          <button
            onClick={toggleSettings}
            className="p-2 hover:bg-purple-100 rounded-lg transition-colors text-purple-600"
            title="设置"
          >
            <SettingsIcon size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
