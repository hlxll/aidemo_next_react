import { create } from 'zustand';

/**
 * zustand：不需要 Provider、reducer、action type。
 * create() 直接返回一个 hook，state 和修改它的方法放在一起。
 * set(partial) 只合并变化的字段（浅合并），其余字段不动。
 */
interface GlobalState {
  count: number;
  userName: string;
  inc: () => void;
  dec: () => void;
  setUserName: (name: string) => void;
  /** 异步 action 就是普通 async 方法，不需要 thunk 中间件 */
  incAsync: (ms?: number) => Promise<void>;
}

export const useGlobalStore = create<GlobalState>((set) => ({
  count: 0,
  userName: '',
  // set 支持函数形式：拿到最新 state，返回要合并的部分
  inc: () => set((state) => ({ count: state.count + 1 })),
  dec: () => set((state) => ({ count: state.count - 1 })),
  setUserName: (name) => set({ userName: name }),
  incAsync: async (ms = 1000) => {
    await new Promise((resolve) => setTimeout(resolve, ms));
    set((state) => ({ count: state.count + 1 }));
  },
}));
