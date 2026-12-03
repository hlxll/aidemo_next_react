const WebSocketService = class WebSocketService {
    private websocket: WebSocket;
    private connectCount: number = 0;
    constructor(url: string) {
        this.websocket = new WebSocket(url);
    }
    connect(callback?: () => void) {
        this.websocket.onopen = () => {
            console.log('Connected to WebSocket server');
            callback?.();
        };
    }
    send(data: string) {
        this.websocket.send(data);
    }
    close() {
        this.websocket.close();
    }
    onMessage(callback: (event: MessageEvent) => void) {
        this.websocket.onmessage = callback;
    }
    onError(callback: (event: Event) => void) {
        this.websocket.onerror = callback;
    }
    isOpen() {
        return this.websocket.readyState === WebSocket.OPEN;
    }
    reconnect() {
        this.connectCount = 0;
        setInterval(() => {
            if (!this.isOpen() && this.connectCount < 6) {
                this.connectCount++;
                this.connect(() => {});
            }
            if (this.connectCount >= 6) {
                this.close();
            }
        }, 5000);
    }
}
export default WebSocketService;
