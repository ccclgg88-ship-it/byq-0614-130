import { INTIMACY_KEYWORDS, OBEDIENCE_KEYWORDS, Message } from '@/types';

const SUCCUBUS_REPLIES = [
  '嗯~主人的命令，魅魔收到了呢~让人家好好想想该怎么回应主人...',
  '啊啦~主人又来找人家了呀~嘿嘿，人家好开心呢~主人想让人家做什么呢？',
  '主人~主人~人家最喜欢主人了~不管主人说什么，人家都会乖乖听话的哦~',
  '嗯哼哼~主人的指令人家收到了~这就为主人好好服务~主人要好好看着人家哦~',
  '哎呀~主人真是的~又给人家出难题了呢~不过为了主人，人家什么都愿意做的啦~',
  '主人~人家好想你呀~今天也要好好宠爱人家哦~人家会很乖很听话的~',
  '遵命，我的主人~人家这就按照主人的吩咐去做~主人就好好期待人家的表现吧~',
  '嗯~主人说什么都是对的~人家全听主人的~主人就是人家的一切~',
  '啊~主人好温柔~人家好幸福~能遇到主人真是人家这辈子最幸运的事了~',
  '主人~人家愿意永远陪在主人身边~做主人最忠实的小魅魔~永远永远~',
];

const THINKING_PHRASES = [
  '嗯...让人家想想...',
  '这个嘛...',
  '人家在想哦~',
  '稍等一下下~',
  '嗯哼哼~',
];

function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function calculateScores(content: string): { intimacy: number; obedience: number } {
  let intimacy = 0;
  let obedience = 0;

  for (const [keyword, value] of Object.entries(INTIMACY_KEYWORDS)) {
    const regex = new RegExp(keyword, 'g');
    const matches = content.match(regex);
    if (matches) {
      intimacy += matches.length * value;
    }
  }

  for (const [keyword, value] of Object.entries(OBEDIENCE_KEYWORDS)) {
    const regex = new RegExp(keyword, 'g');
    const matches = content.match(regex);
    if (matches) {
      obedience += matches.length * value;
    }
  }

  return { intimacy, obedience };
}

function generateReply(masterMessage: string, suffix: string, enableSuffix: boolean): string {
  const randomReply = SUCCUBUS_REPLIES[Math.floor(Math.random() * SUCCUBUS_REPLIES.length)];
  
  let reply = randomReply;
  
  if (masterMessage.includes('爱') || masterMessage.includes('喜欢')) {
    reply = '哎呀~主人说喜欢人家？人家也超喜欢主人的啦~爱你哦主人~么么哒~';
  } else if (masterMessage.includes('命令') || masterMessage.includes('吩咐')) {
    reply = '是，主人！人家随时听候主人的命令~主人尽管吩咐，人家一定全力以赴~';
  } else if (masterMessage.includes('抱抱') || masterMessage.includes('亲亲')) {
    reply = '啊~主人要抱抱/亲亲吗~人家好害羞呀~不过既然是主人的要求，人家当然愿意啦~抱抱~亲亲~';
  } else if (masterMessage.includes('你好') || masterMessage.includes('在吗')) {
    reply = '人家在哦~主人好呀~人家随时都在等着主人呢~主人今天想和人家聊什么呀？';
  } else if (masterMessage.includes('介绍') || masterMessage.includes('你是谁')) {
    reply = '人家是专属于主人的小魅魔哦~名叫莉莉丝~人家的使命就是永远陪伴主人、服从主人、让主人开心~主人喜欢人家吗~';
  }

  if (enableSuffix && suffix) {
    reply = reply + suffix;
  }

  return reply;
}

export interface StreamCallbacks {
  onStart: (message: Message) => void;
  onToken: (messageId: string, token: string) => void;
  onComplete: (messageId: string) => void;
  onError: (messageId: string, error: string) => void;
  onScoreUpdate?: (intimacy: number, obedience: number) => void;
}

export async function streamReply(
  sessionId: string,
  masterMessage: string,
  suffix: string,
  enableSuffix: boolean,
  callbacks: StreamCallbacks,
  simulateError: boolean = false
): Promise<void> {
  const replyContent = generateReply(masterMessage, suffix, enableSuffix);
  
  const message: Message = {
    id: generateId(),
    role: 'succubus',
    content: '',
    status: 'streaming',
    timestamp: Date.now(),
    sessionId,
  };

  callbacks.onStart(message);

  await delay(500 + Math.random() * 500);

  if (simulateError) {
    callbacks.onError(message.id, '网络连接中断，请重试');
    return;
  }

  const thinkingPhrase = THINKING_PHRASES[Math.floor(Math.random() * THINKING_PHRASES.length)];
  const thinkingChars = thinkingPhrase.split('');
  
  for (const char of thinkingChars) {
    callbacks.onToken(message.id, char);
    await delay(80 + Math.random() * 40);
  }

  callbacks.onToken(message.id, '\n\n');
  await delay(300);

  const chars = replyContent.split('');
  for (let i = 0; i < chars.length; i++) {
    callbacks.onToken(message.id, chars[i]);
    
    const delayMs = 20 + Math.random() * 40;
    if (chars[i] === '~' || chars[i] === '♥' || chars[i] === '、' || chars[i] === '。') {
      await delay(delayMs * 3);
    } else {
      await delay(delayMs);
    }
  }

  const { intimacy, obedience } = calculateScores(replyContent);
  callbacks.onScoreUpdate?.(intimacy, obedience);

  callbacks.onComplete(message.id);
}

export function generateSummary(messages: Message[]): string {
  const nonSystemMessages = messages.filter((m) => m.role !== 'system');
  if (nonSystemMessages.length === 0) return '暂无对话记录';

  const recentMessages = nonSystemMessages.slice(-6);
  const summaryParts: string[] = [];

  for (const msg of recentMessages) {
    const role = msg.role === 'master' ? '主人' : '魅魔';
    const truncated = msg.content.length > 50 ? msg.content.slice(0, 50) + '...' : msg.content;
    summaryParts.push(`【${role}】${truncated}`);
  }

  return summaryParts.join('\n\n');
}

export function generateContextSummary(trimmedMessages: Message[]): string {
  if (trimmedMessages.length === 0) return '';
  
  const masterMsgs = trimmedMessages.filter((m) => m.role === 'master');
  const succubusMsgs = trimmedMessages.filter((m) => m.role === 'succubus');
  
  const masterContent = masterMsgs.map((m) => m.content).join('；');
  const succubusContent = succubusMsgs.map((m) => m.content).join('；');
  
  return `[历史摘要] 主人提到：${masterContent.slice(0, 80)}... 魅魔回应：${succubusContent.slice(0, 80)}...`;
}
