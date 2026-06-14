import { useState, useEffect } from 'react';
import SessionSidebar from '@/components/SessionSidebar';
import ChatHeader from '@/components/ChatHeader';
import MessageList from '@/components/MessageList';
import MessageInput from '@/components/MessageInput';
import ContextDrawer from '@/components/ContextDrawer';
import SettingsModal from '@/components/SettingsModal';
import { useChatStore } from '@/store/chatStore';
import { cn } from '@/lib/utils';

export default function ChatPage() {
  const {
    currentSessionId,
    messages,
    isContextDrawerOpen,
    isSettingsOpen,
    toggleContextDrawer,
    toggleSettings,
    createSession,
    sessions,
    loadFromStorage,
  } = useChatStore();

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    loadFromStorage();
    
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, [loadFromStorage]);

  useEffect(() => {
    if (Object.keys(sessions).length === 0) {
      createSession();
    }
  }, [sessions, createSession]);

  const sessionMessages = currentSessionId ? messages[currentSessionId] || [] : [];

  return (
    <div className="h-screen flex bg-gradient-to-br from-purple-50 via-pink-50 to-purple-50 overflow-hidden">
      {isMobile && isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-30 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div
        className={cn(
          'w-72 flex-shrink-0 z-40 transition-all duration-300',
          isMobile ? (isSidebarOpen ? 'fixed inset-y-0 left-0 translate-x-0' : '-translate-x-full') : ''
        )}
      >
        <SessionSidebar className="h-full" />
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        <ChatHeader onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

        <div className="flex-1 flex flex-col min-h-0">
          <MessageList messages={sessionMessages} />
          <MessageInput />
        </div>
      </div>

      <ContextDrawer isOpen={isContextDrawerOpen} onClose={toggleContextDrawer} />

      <SettingsModal isOpen={isSettingsOpen} onClose={toggleSettings} />
    </div>
  );
}
