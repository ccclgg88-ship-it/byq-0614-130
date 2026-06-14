# 魅魔聊天室 - 组件结构与状态流说明

## 一、项目结构

```
src/
├── components/           # UI 组件
│   ├── ChatHeader.tsx       # 顶部导航栏（亲密度条、服从度徽章、设置按钮）
│   ├── ContextDrawer.tsx    # 右侧上下文记忆抽屉
│   ├── MessageBubble.tsx    # 单条消息气泡
│   ├── MessageInput.tsx     # 底部消息输入框
│   ├── MessageList.tsx      # 消息列表（虚拟滚动）
│   ├── SessionSidebar.tsx   # 左侧会话列表
│   └── SettingsModal.tsx    # 设置弹窗
├── pages/
│   └── ChatPage.tsx         # 聊天主页面
├── services/
│   └── streamReply.ts       # Mock 流式回复服务
├── store/
│   └── chatStore.ts         # Zustand 全局状态管理
├── types/
│   └── index.ts             # TypeScript 类型定义
├── App.tsx                  # 应用入口
├── main.tsx                 # React 挂载点
└── index.css                # 全局样式
```

## 二、核心组件说明

### 1. ChatPage（主页面）
- **职责**：页面布局容器，整合所有子组件
- **状态**：侧边栏展开/收起、响应式布局
- **交互**：监听窗口大小变化，移动端适配

### 2. SessionSidebar（左侧会话列表）
- **职责**：展示所有会话、创建新会话、删除会话
- **数据来源**：`useChatStore().sessions`
- **关键功能**：
  - 按更新时间倒序排列
  - 显示亲密度进度条预览
  - 悬停显示删除按钮

### 3. ChatHeader（顶部导航栏）
- **职责**：展示当前会话信息、亲密度条、服从度徽章
- **数据来源**：当前 session 的 intimacy / obedience
- **关键功能**：
  - 亲密度进度条（0-100）
  - 服从度等级徽章（初识 → 乖巧 → 顺从 → 忠诚 → 绝对服从）
  - 上下文抽屉入口、设置入口

### 4. MessageList（消息列表）
- **职责**：渲染消息流，虚拟滚动优化性能
- **技术方案**：react-window VariableSizeList
- **关键功能**：
  - 动态高度计算
  - 自动滚动到底部
  - 空状态引导页
  - 快捷回复建议

### 5. MessageBubble（消息气泡）
- **职责**：单条消息的渲染
- **支持类型**：主人消息 / 魅魔消息 / 系统消息
- **关键功能**：
  - Markdown 渲染（react-markdown + remark-gfm）
  - 流式打字效果
  - 超长消息折叠/展开
  - 失败重试按钮
  - 发送状态指示

### 6. MessageInput（输入框）
- **职责**：消息输入与发送
- **关键功能**：
  - Enter 发送，Shift+Enter 换行
  - 自动增高（最大 150px）
  - 流式输出中禁用发送
  - 草稿自动保存（localStorage）
  - 每日配额提示

### 7. ContextDrawer（右侧上下文抽屉）
- **职责**：展示会话状态与上下文记忆
- **内容模块**：
  - 会话状态卡（亲密度、服从度、今日配额）
  - 历史摘要区（系统消息中的摘要）
  - 最近 N 轮对话预览
  - 互动提示

### 8. SettingsModal（设置弹窗）
- **职责**：应用配置
- **可配置项**：
  - 上下文记忆轮数（5/10/20）
  - 魅魔口癖后缀
  - 口癖开关
  - 每日指令配额

## 三、状态流（State Flow）

### 3.1 发送消息流程

```
用户输入 → 点击发送/Enter
    ↓
sendMessage(content)  [chatStore action]
    ↓
┌─ 校验：isStreaming? 配额用尽?
│   ↓ 否
├─ 创建主人消息 (status: completed)
│   ↓
├─ 配额计数 +1 (localStorage)
│   ↓
├─ 上下文裁剪检查
│   ├─ 超出 N 轮? → 裁剪最早消息 → 生成摘要 → 追加到系统消息
│   └─ 未超出 → 继续
│   ↓
└─ 调用 streamReply()  [Mock 服务]
        ↓
        ├─ onStart → 创建魅魔消息 (status: streaming, content: '')
        ├─ onToken → 逐字追加 content
        ├─ onScoreUpdate → 更新 intimacy / obedience
        └─ onComplete → status: completed
```

### 3.2 流式回复状态机

```
idle  (空闲，可发送)
  ↓ send
sending  (发送中，禁用输入)
  ↓ onStart
streaming  (流式输出中，禁用输入)
  ↓ onComplete
completed  (完成，恢复输入)
  ↓ 失败
failed  (失败，显示重试按钮)
  ↓ retry
streaming  (重试不扣配额)
```

### 3.3 上下文窗口管理

```
消息数增长
    ↓
nonSystemMessages.length > contextRounds * 2 ?
    ↓ 是
┌─ 计算超出数量 excessCount
├─ 取出最早的 excessCount 条非系统消息
├─ 生成摘要文本 generateContextSummary()
├─ 追加/合并到 system 消息中
└─ 从消息列表中移除这些消息
```

### 3.4 亲密度与服从度计算

- **触发时机**：每条魅魔消息回复完成时
- **计算规则**：
  - 遍历 `INTIMACY_KEYWORDS` 关键词表
  - 统计每个关键词出现次数 × 对应分值
  - 累加到当前会话的 intimacy / obedience
  - 上限 100，下限 0

## 四、数据持久化

### 4.1 会话数据
- **存储位置**：localStorage (`succubus-chat-storage`)
- **存储内容**：sessions, messages, settings, currentSessionId
- **实现方式**：zustand persist middleware

### 4.2 每日配额
- **存储位置**：localStorage (`quota_{sessionId}_{date}`)
- **过期策略**：按日期自动重置（key 中包含日期）
- **重试规则**：重试失败消息不扣减配额

### 4.3 草稿
- **存储位置**：session.draft (随会话一起持久化)
- **保存时机**：输入防抖 500ms 后
- **恢复时机**：切换会话时自动加载

## 五、虚拟滚动实现

### 技术选型
- **库**：react-window v1.8.11
- **组件**：VariableSizeList
- **原因**：消息高度不固定，需要动态计算

### 核心逻辑
1. 首次渲染使用预估高度 `ESTIMATED_ITEM_SIZE = 120px`
2. 每条消息渲染后，通过 ref 测量实际高度
3. 调用 `resetAfterIndex()` 重新计算布局
4. 滚动时按需渲染，仅保留可视区域 + overscan 条

## 六、异常与边界处理

| 场景 | 处理方式 |
|------|----------|
| 网络中断 | 消息标记为 failed，显示重试按钮 |
| 消息超长 (>500字) | 默认折叠，点击展开 |
| 空会话 | 显示引导页 + 快捷回复建议 |
| 配额用尽 | 禁用输入框，提示明日再来 |
| 流式中重复发送 | 输入框禁用，按钮置灰 |
| 上下文溢出 | 自动裁剪 + 摘要保存 |
| 刷新页面 | 从 localStorage 恢复所有状态 |
