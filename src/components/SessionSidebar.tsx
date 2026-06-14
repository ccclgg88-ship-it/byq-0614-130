import { useChatStore } from '@/store/chatStore';
import { Plus, Trash2, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SessionSidebarProps {
  className?: string;
}

export default function SessionSidebar({ className }: SessionSidebarProps) {
  const { sessions, currentSessionId, selectSession, createSession, deleteSession } = useChatStore();

  const sessionList = Object.values(sessions).sort((a, b) => b.updatedAt - a.updatedAt);

  const handleDelete = (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    if (confirm('确定要删除这个会话吗？')) {
      deleteSession(sessionId);
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const sameDay = date.toDateString() === now.toDateString();
    
    if (sameDay) {
      return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
  };

  return (
    <div className={cn('flex flex-col h-full bg-gradient-to-b from-purple-900/20 to-pink-900/20 border-r border-purple-200/30', className)}>
      <div className="p-4 border-b border-purple-200/30">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center">
            <span className="text-white text-lg">😈</span>
          </div>
          <div>
            <h1 className="font-bold text-purple-900">魅魔聊天室</h1>
            <p className="text-xs text-purple-500">专属于主人的小魅魔</p>
          </div>
        </div>
        
        <button
          onClick={createSession}
          className="w-full py-2.5 px-4 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white rounded-lg flex items-center justify-center gap-2 transition-all duration-200 shadow-md hover:shadow-lg"
        >
          <Plus size={18} />
          <span>新建对话</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {sessionList.length === 0 ? (
          <div className="text-center py-8 text-purple-400">
            <MessageCircle size={32} className="mx-auto mb-2 opacity-50" />
            <p className="text-sm">还没有对话</p>
            <p className="text-xs">点击上方按钮开始</p>
          </div>
        ) : (
          sessionList.map((session) => (
            <div
              key={session.id}
              onClick={() => selectSession(session.id)}
              className={cn(
                'group relative p-3 rounded-lg cursor-pointer transition-all duration-200',
                currentSessionId === session.id
                  ? 'bg-gradient-to-r from-pink-500/20 to-purple-500/20 border border-pink-300/50'
                  : 'hover:bg-purple-100/50 border border-transparent'
              )}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-purple-900 truncate text-sm">
                    {session.title}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-1 bg-purple-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-pink-400 to-purple-400 transition-all duration-300"
                        style={{ width: `${session.intimacy}%` }}
                      />
                    </div>
                    <span className="text-xs text-purple-400 flex-shrink-0">
                      {formatDate(session.updatedAt)}
                    </span>
                  </div>
                </div>
                
                <button
                  onClick={(e) => handleDelete(e, session.id)}
                  className="opacity-0 group-hover:opacity-100 ml-2 p-1 text-purple-400 hover:text-red-500 transition-all duration-200 flex-shrink-0"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs px-2 py-0.5 bg-pink-100 text-pink-600 rounded-full">
                  亲密度 {session.intimacy}
                </span>
                <span className="text-xs px-2 py-0.5 bg-purple-100 text-purple-600 rounded-full">
                  服从 {session.obedience}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
