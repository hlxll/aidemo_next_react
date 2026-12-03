/**
 * 独立线程：负责把 WebSocket 收到的原始字符串解析成结构化数据。
 * 主线程只做“转发 + 渲染”，解析这类 CPU 工作放在这里，不阻塞 UI。
 */

/** 主线程 → worker */
export interface ThreeWorkerInput {
  id: number;
  raw: string;
}

/** worker → 主线程 */
export interface ThreeWorkerOutput {
  id: number;
  /** 解析出的文本（后端现在推的是 {"text":"你好"}） */
  text: string;
  /** 原始字节长度，可用于判断数据量 */
  length: number;
  /** worker 处理完成的时刻 */
  processedAt: number;
}

self.onmessage = (event: MessageEvent<ThreeWorkerInput>) => {
  const { id, raw } = event.data;

  let text = raw;
  try {
    const parsed = JSON.parse(raw) as { text?: string };
    text = parsed.text ?? raw;
  } catch {
    // 不是 JSON 就按纯文本处理
  }

  const output: ThreeWorkerOutput = {
    id,
    text,
    length: raw.length,
    processedAt: Date.now(),
  };
  self.postMessage(output);
};

// 让这个文件被当作模块处理（Vite 下 type: 'module' 的 worker 需要）
export {};
