import { useEffect, useRef } from 'react';
import { API_BASE_URL } from '../../api';
import WebSocketService from '../../utils/websocket';
import type { ThreeWorkerInput, ThreeWorkerOutput } from '../../worker/threeData.worker';

const WS_TEXT_URL =
  import.meta.env.VITE_WS_TEXT_URL ??
  (import.meta.env.DEV
    ? 'ws://localhost:3000/text-streaming'
    : `${location.protocol === 'https:' ? 'wss:' : 'ws:'}//${location.host}/api/text-streaming`);

const ThreePage = () => {
  // 后端 /three 直接返回一整页 HTML，用 iframe 嵌进来
  const threeURL = `${API_BASE_URL}/three`;
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    /** worker 处理完的数据，等 rAF 统一消费 */
    const buffer: ThreeWorkerOutput[] = [];
    let seq = 0;
    let rafId = 0;

    // Vite 写法：new URL + import.meta.url，构建时会单独打包成 chunk
    const worker = new Worker(
      new URL('../../worker/threeData.worker.ts', import.meta.url),
      { type: 'module' },
    );

    // ① worker 处理完 → 进缓冲，不碰 DOM、不触发 React 渲染
    worker.onmessage = (event: MessageEvent<ThreeWorkerOutput>) => {
      buffer.push(event.data);
      if (buffer.length > 500) buffer.splice(0, buffer.length - 500); // 防止后台标签页堆积
    };

    // ② WS 收到原始字符串 → 直接丢给 worker
    const websocketService = new WebSocketService(WS_TEXT_URL);
    websocketService.connect(() => {
      websocketService.send('client-start');
    });
    websocketService.onMessage((event) => {
      const input: ThreeWorkerInput = { id: ++seq, raw: String(event.data) };
      worker.postMessage(input);
    });
    websocketService.onError((event) => {
      console.error('WebSocket error:', (event as ErrorEvent)?.message);
    });

    // ③ 每帧消费一次：用最新一条驱动渲染，避免同帧多次渲染
    const loop = () => {
      if (buffer.length > 0) {
        const latest = buffer[buffer.length - 1];
        buffer.length = 0; // 清空，下次循环复用这个数组

        // iframe 是独立文档，必须 postMessage 才能把数据传进去
        iframeRef.current?.contentWindow?.postMessage(
          { type: 'three-data', payload: latest },
          '*',
        );
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      websocketService.close();
      worker.terminate();
    };
  }, []);

  return (
    <div>
      <iframe
        ref={iframeRef}
        src={threeURL}
        title="Three.js 场景"
        style={{ width: '100vw', height: '100vh', border: 'none' }}
      />
    </div>
  );
};

export default ThreePage;
