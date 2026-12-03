import { legacy_createStore as createStore, applyMiddleware, combineReducers, type Reducer } from 'redux';
import { thunk, type ThunkAction, type ThunkDispatch } from 'redux-thunk';
import { useDispatch, useSelector, type TypedUseSelectorHook } from 'react-redux';
import { userReducer, type UserAction, type UserState } from './user';

/** counter 模块的 state（也可以像 user 一样拆成独立文件） */
export interface CounterState {
  count: number;
  tool: string;
}

const counterInitialState: CounterState = {
  count: 0,
  tool: 'weather',
};

export type CounterAction =
  | { type: 'counter/increment'; payload: number }
  | { type: 'counter/decrement' }
  | { type: 'tool/set'; payload: string };

/** reducer：纯函数，(旧 state, action) => 新 state，不修改旧 state、不写副作用 */
function counterReducer(state: CounterState = counterInitialState, action: CounterAction): CounterState {
  switch (action.type) {
    case 'counter/increment':
      return { ...state, count: state.count + action.payload };
    case 'counter/decrement':
      return { ...state, count: state.count - 1 };
    case 'tool/set':
      return { ...state, tool: action.payload };
    default:
      return state;
  }
}

export interface RootState {
  counter: CounterState;
  user: UserState;
}
export type AppAction = CounterAction | UserAction;

/**
 * 多个模块的 reducer 合并成一个根 reducer，state 结构 = { counter: {...}, user: {...} }。
 * 注：redux 5 的 combineReducers 遇到窄 action 联合类型时会把 preloadedState 推成 never
 * （条件类型的逆变问题），这里显式断言成 Reducer<RootState, AppAction> 绕开。
 */
const rootReducer = combineReducers({
  counter: counterReducer,
  user: userReducer,
}) as unknown as Reducer<RootState, AppAction>;

/** applyMiddleware(thunk)：让 dispatch 除了接收 action 对象，还能接收函数（异步 action） */
export const store = createStore(rootReducer, applyMiddleware(thunk));

export type AppDispatch = ThunkDispatch<RootState, unknown, AppAction>;
export type AppThunk<R = void> = ThunkAction<R, RootState, unknown, AppAction>;

/* ---------- counter 模块的 action creators ---------- */
export const increment = (step = 1): CounterAction => ({ type: 'counter/increment', payload: step });
export const decrement = (): CounterAction => ({ type: 'counter/decrement' });
export const setTool = (tool: string): CounterAction => ({ type: 'tool/set', payload: tool });

/** thunk 异步 action：dispatch 一个函数，函数里拿到 dispatch / getState，异步完成后再发同步 action */
export const incrementAsync = (ms = 1000): AppThunk<Promise<void>> => async (dispatch) => {
  await new Promise((resolve) => setTimeout(resolve, ms));
  dispatch(increment());
};

/* ---------- 带类型的 hooks，组件里直接用这两个 ---------- */
export const UseAppDispatch = () => useDispatch<AppDispatch>();
export const UseAppSelector: TypedUseSelectorHook<RootState> = useSelector;
