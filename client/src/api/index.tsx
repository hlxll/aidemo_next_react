type RequestBody = Record<string, unknown>;

// 生产：同源 /api（由 nginx 转发到 NestJS）
// 本地开发：直接连 3000，可用 VITE_API_BASE_URL 覆盖
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.DEV ? 'http://localhost:3000' : '/api');
async function post(url: string, body: RequestBody, options?:{signal?: AbortSignal, method?:string}) {
    try{
        const response = await fetch(`${API_BASE_URL}${url}`, {
            method: options?.method ?? 'POST',
            signal: options?.signal,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });
        if (!response.ok) {
            console.log(response)
            // 如果含有AbortError类似的错误，是手动停止，不抛出错误，防止调用地方重试
            throw new Error(`Request failed: ${response.status}`);
        }

        return response;
    }catch(e){
        console.log(e)
        return null
    }
}
async function upload(url: string, body: FormData) {
    const abortController = new AbortController();
    // 不要手写 Content-Type：浏览器会自动补上 multipart/form-data; boundary=xxx，
    // 手动设置会丢掉 boundary，后端解析时报 "Multipart: Boundary not found"
    const response = await fetch(`${API_BASE_URL}${url}`, {
        method: 'POST',
        signal: abortController.signal,
        body,
    });
    return response;
}
export const api = { post, upload };