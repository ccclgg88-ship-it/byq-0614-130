import { useChatStore } from '@/store/chatStore';
import { X, Settings, MessageSquare, Hash, ToggleLeft } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { settings, updateSettings } = useChatStore();
  const [localSettings, setLocalSettings] = useState(settings);

  const handleSave = () => {
    updateSettings(localSettings);
    onClose();
  };

  const contextRoundOptions: Array<5 | 10 | 20> = [5, 10, 20];

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 bg-black/40 z-50 flex items-center justify-center transition-opacity duration-300',
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={onClose}
      >
        <div
          className={cn(
            'bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 transform transition-all duration-300',
            isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
          )}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center">
                <Settings size={20} className="text-white" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">设置</h2>
                <p className="text-sm text-gray-500">自定义你的魅魔体验</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500"
            >
              <X size={20} />
            </button>
          </div>

          <div className="p-6 space-y-6">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
                <Hash size={16} />
                上下文记忆轮数
              </label>
              <div className="flex gap-2">
                {contextRoundOptions.map((rounds) => (
                  <button
                    key={rounds}
                    onClick={() => setLocalSettings((s) => ({ ...s, contextRounds: rounds }))}
                    className={cn(
                      'flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all duration-200',
                      localSettings.contextRounds === rounds
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    )}
                  >
                    {rounds} 轮
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-2">
                超出轮数的对话会被自动摘要，保留在系统消息中
              </p>
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
                <MessageSquare size={16} />
                魅魔口癖后缀
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={localSettings.succubusSuffix}
                  onChange={(e) =>
                    setLocalSettings((s) => ({ ...s, succubusSuffix: e.target.value }))
                  }
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-transparent"
                  placeholder="~主人♥"
                  disabled={!localSettings.enableSuffix}
                />
              </div>
              <p className="text-xs text-gray-400 mt-2">
                魅魔每次回复的结尾都会自动追加这个后缀
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ToggleLeft size={16} className="text-gray-500" />
                <span className="text-sm font-medium text-gray-700">启用口癖后缀</span>
              </div>
              <button
                onClick={() =>
                  setLocalSettings((s) => ({ ...s, enableSuffix: !s.enableSuffix }))
                }
                className={cn(
                  'relative w-12 h-6 rounded-full transition-colors duration-200',
                  localSettings.enableSuffix
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500'
                    : 'bg-gray-300'
                )}
              >
                <span
                  className={cn(
                    'absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200',
                    localSettings.enableSuffix ? 'translate-x-6' : 'translate-x-0.5'
                  )}
                />
              </button>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                每日指令配额
              </label>
              <input
                type="number"
                value={localSettings.dailyQuota}
                onChange={(e) =>
                  setLocalSettings((s) => ({
                    ...s,
                    dailyQuota: parseInt(e.target.value) || 50,
                  }))
                }
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-transparent"
              />
              <p className="text-xs text-gray-400 mt-2">
                每天最多可以发送的指令数量（重试不消耗配额）
              </p>
            </div>
          </div>

          <div className="flex gap-3 p-6 border-t border-gray-100">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              className="flex-1 py-2.5 px-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-lg font-medium transition-all shadow-md hover:shadow-lg"
            >
              保存设置
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
