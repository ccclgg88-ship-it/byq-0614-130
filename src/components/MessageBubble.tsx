import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message } from '@/types';
import { useChatStore } from '@/store/chatStore';
import { RefreshCw, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MessageBubbleProps {
  message: Message;
}

const COLLAPSE_THRESHOLD = 500;

export default function MessageBubble({ message }: MessageBubbleProps) {
  const [isCollapsed, setIsCollapsed] = useState(message.content.length > COLLAPSE_THRESHOLD);
  const { retryMessage, isStreaming: isGlobalStreaming } = useChatStore();
  const contentRef = useRef<HTMLDivElement>(null);

  const isMaster = message.role === 'master';
  const isSystem = message.role === 'system';
  const isFailed = message.status === 'failed';
  const isStreaming = message.status === 'streaming';

  const displayContent = isCollapsed && message.content.length > COLLAPSE_THRESHOLD
    ? message.content.slice(0, COLLAPSE_THRESHOLD) + '...'
    : message.content;

  const shouldShowCollapse = message.content.length > COLLAPSE_THRESHOLD;

  if (isSystem) {
    return (
      <div className="flex justify-center my-4">
        <div className="max-w-md px-4 py-2 bg-purple-100/50 rounded-lg text-xs text-purple-500 text-center">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {message.content}
          </ReactMarkdown>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex w-full mb-4',
        isMaster ? 'justify-end' : 'justify-start'
      )}
    >
      <div
        className={cn(
          'flex gap-3 max-w-[75%]',
          isMaster ? 'flex-row-reverse' : 'flex-row'
        )}
      >
        <div
          className={cn(
            'w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center text-lg',
            isMaster
              ? 'bg-gradient-to-br from-blue-400 to-blue-600'
              : 'bg-gradient-to-br from-pink-400 to-purple-500'
          )}
        >
          {isMaster ? '👤' : '😈'}
        </div>

        <div className={cn('flex flex-col', isMaster ? 'items-end' : 'items-start')}>
          <div className="text-xs text-purple-400 mb-1">
            {isMaster ? '主人' : '莉莉丝'}
            {isStreaming && <span className="ml-2 text-pink-400">思考中...</span>}
          </div>

          <div
            ref={contentRef}
            className={cn(
              'relative px-4 py-3 rounded-2xl',
              isMaster
                ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-tr-sm'
                : isFailed
                ? 'bg-red-50 border border-red-200 text-red-700 rounded-tl-sm'
                : 'bg-white border border-purple-100 text-gray-800 rounded-tl-sm shadow-sm'
            )}
          >
            {isFailed && (
              <div className="flex items-center gap-2 mb-2 text-red-500">
                <AlertCircle size={16} />
                <span className="text-sm font-medium">发送失败</span>
              </div>
            )}

            <div className={cn(
              'prose prose-sm max-w-none',
              isMaster ? 'prose-invert' : ''
            )}>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {displayContent}
              </ReactMarkdown>
            </div>

            {isStreaming && (
              <span className="inline-block w-2 h-4 ml-1 bg-pink-400 animate-pulse align-middle" />
            )}

            {shouldShowCollapse && (
              <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className={cn(
                  'mt-2 flex items-center gap-1 text-xs',
                  isMaster ? 'text-blue-200 hover:text-white' : 'text-purple-400 hover:text-purple-600'
                )}
              >
                {isCollapsed ? (
                  <>
                    <ChevronDown size={14} />
                    展开全部
                  </>
                ) : (
                  <>
                    <ChevronUp size={14} />
                    收起
                  </>
                )}
              </button>
            )}
          </div>

          {isFailed && (
            <button
              onClick={() => retryMessage(message.id)}
              disabled={isGlobalStreaming}
              className="mt-2 flex items-center gap-1 px-3 py-1.5 text-xs bg-purple-100 hover:bg-purple-200 text-purple-600 rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshCw size={12} />
              重新发送
            </button>
          )}

          <div className="text-xs text-purple-300 mt-1">
            {new Date(message.timestamp).toLocaleTimeString('zh-CN', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
