import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { useChatStore } from '@/store/chatStore';
import { Send, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MessageInputProps {
  className?: string;
}

export default function MessageInput({ className }: MessageInputProps) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { sendMessage, isStreaming, currentSessionId, sessions, saveDraft, settings } = useChatStore();

  const session = currentSessionId ? sessions[currentSessionId] : null;

  useEffect(() => {
    if (session?.draft && value === '') {
      setValue(session.draft);
    }
  }, [currentSessionId]);

  useEffect(() => {
    if (currentSessionId) {
      const timer = setTimeout(() => {
        saveDraft(currentSessionId, value);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [value, currentSessionId, saveDraft]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [value]);

  const handleSend = () => {
    if (!value.trim() || isStreaming) return;
    sendMessage(value.trim());
    setValue('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const today = new Date().toDateString();
  const storageKey = `quota_${currentSessionId}_${today}`;
  const quotaUsed = currentSessionId ? parseInt(localStorage.getItem(storageKey) || '0', 10) : 0;
  const quotaRemaining = settings.dailyQuota - quotaUsed;

  const isLowQuota = quotaRemaining <= 5;
  const isOutOfQuota = quotaRemaining <= 0;

  return (
    <div className={cn('p-4 border-t border-purple-100 bg-white', className)}>
      {isLowQuota && (
        <div className={cn(
          'mb-3 px-3 py-2 rounded-lg text-xs flex items-center gap-2',
          isOutOfQuota
            ? 'bg-red-50 text-red-600 border border-red-200'
            : 'bg-amber-50 text-amber-600 border border-amber-200'
        )}>
          <AlertTriangle size={14} />
          <span>
            {isOutOfQuota
              ? `今日指令配额已用完（${settings.dailyQuota}条），请明天再来哦~主人♥`
              : `今日剩余指令：${quotaRemaining} 条`}
          </span>
        </div>
      )}

      <div className="flex items-end gap-3">
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isStreaming ? '魅魔正在思考中...' : '输入你的指令，主人~'}
            disabled={isStreaming || isOutOfQuota}
            rows={1}
            className={cn(
              'w-full px-4 py-3 pr-12 border border-purple-200 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-transparent transition-all',
              'bg-gradient-to-r from-purple-50/50 to-pink-50/50',
              (isStreaming || isOutOfQuota) && 'opacity-50 cursor-not-allowed'
            )}
            style={{ minHeight: '48px', maxHeight: '150px' }}
          />
          
          <div className="absolute right-3 bottom-3 text-xs text-purple-300">
            Enter 发送
          </div>
        </div>

        <button
          onClick={handleSend}
          disabled={!value.trim() || isStreaming || isOutOfQuota}
          className={cn(
            'p-3 rounded-full transition-all duration-200 flex-shrink-0',
            value.trim() && !isStreaming && !isOutOfQuota
              ? 'bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white shadow-md hover:shadow-lg hover:scale-105'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          )}
        >
          <Send size={20} className={cn(isStreaming && 'animate-pulse')} />
        </button>
      </div>

      {isStreaming && (
        <div className="mt-2 text-center">
          <span className="text-xs text-purple-400 animate-pulse">
            ✨ 魅魔正在努力思考中...请稍等~主人♥
          </span>
        </div>
      )}
    </div>
  );
}
