import { useRef, useEffect, useCallback, useState } from 'react';
import { VariableSizeList as List } from 'react-window';
import MessageBubble from './MessageBubble';
import { Message } from '@/types';
import { useChatStore } from '@/store/chatStore';

interface MessageListProps {
  messages: Message[];
}

const ESTIMATED_ITEM_SIZE = 120;

export default function MessageList({ messages }: MessageListProps) {
  const listRef = useRef<List>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerHeight, setContainerHeight] = useState(600);
  const sizeMapRef = useRef<Map<string, number>>(new Map());
  const { currentSessionId, sessions } = useChatStore();

  const session = currentSessionId ? sessions[currentSessionId] : null;

  useEffect(() => {
    const updateHeight = () => {
      if (containerRef.current) {
        setContainerHeight(containerRef.current.clientHeight);
      }
    };

    updateHeight();
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, []);

  const getItemSize = useCallback((index: number) => {
    const message = messages[index];
    if (!message) return ESTIMATED_ITEM_SIZE;
    const cachedSize = sizeMapRef.current.get(message.id);
    if (cachedSize) return cachedSize;
    return ESTIMATED_ITEM_SIZE;
  }, [messages]);

  const setItemSize = useCallback((index: number, size: number) => {
    const message = messages[index];
    if (!message) return;
    sizeMapRef.current.set(message.id, size);
    if (listRef.current) {
      listRef.current.resetAfterIndex(index);
    }
  }, [messages]);

  const scrollToBottom = useCallback(() => {
    if (listRef.current && messages.length > 0) {
      listRef.current.scrollToItem(messages.length - 1, 'end');
    }
  }, [messages.length]);

  useEffect(() => {
    const timer = setTimeout(() => {
      scrollToBottom();
    }, 100);
    return () => clearTimeout(timer);
  }, [messages, scrollToBottom]);

  const hasMessages = messages.length > 0;
  const nonSystemMessages = messages.filter((m) => m.role !== 'system');

  const Row = useCallback(({ index, style }: { index: number; style: React.CSSProperties }) => {
    const rowRef = useRef<HTMLDivElement>(null);
    const message = messages[index];

    useEffect(() => {
      if (rowRef.current) {
        const height = rowRef.current.getBoundingClientRect().height;
        if (height > 0) {
          setItemSize(index, height + 16);
        }
      }
    }, [index, message.content, setItemSize]);

    return (
      <div style={style}>
        <div ref={rowRef} style={{ padding: '0 16px' }}>
          <MessageBubble message={message} />
        </div>
      </div>
    );
  }, [messages, setItemSize]);

  if (!hasMessages || nonSystemMessages.length === 0) {
    return (
      <div ref={containerRef} className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-pink-200 to-purple-200 flex items-center justify-center">
            <span className="text-5xl">😈</span>
          </div>
          <h3 className="text-xl font-bold text-purple-800 mb-2">
            {session ? `欢迎回来，主人~` : '开始你的第一次对话'}
          </h3>
          <p className="text-purple-500 max-w-md">
            {session
              ? '这个会话还没有消息，在下方输入框发送你的第一条指令吧~主人♥'
              : '点击左侧「新建对话」按钮，或者直接在下方发送你的第一条指令~'}
          </p>
          <div className="mt-6 flex flex-wrap gap-2 justify-center">
            {['你好呀', '介绍一下你自己', '给我讲个故事', '我喜欢你'].map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => {
                  const { sendMessage } = useChatStore.getState();
                  sendMessage(suggestion);
                }}
                className="px-4 py-2 text-sm bg-purple-100 hover:bg-purple-200 text-purple-600 rounded-full transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex-1 overflow-hidden">
      <List
        ref={listRef}
        height={containerHeight}
        itemCount={messages.length}
        itemSize={getItemSize}
        estimatedItemSize={ESTIMATED_ITEM_SIZE}
        width="100%"
        style={{ overflowX: 'hidden' }}
      >
        {Row}
      </List>
    </div>
  );
}
