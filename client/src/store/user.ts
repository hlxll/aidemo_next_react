/**
 * user 模块（slice）：只管理自己的 state / action / reducer，
 * 最后在 store/index.ts 里用 combineReducers 合并进根 store。
 * 注意：不要再单独 createStore，一个应用只有一个 store。
 */

export interface UserState {
  name: string;
  age: number;
}

const initialState: UserState = {
  name: '',
  age: 0,
};

export type UserAction =
  | { type: 'user/setName'; payload: string }
  | { type: 'user/setAge'; payload: number };

export function userReducer(state: UserState = initialState, action: UserAction): UserState {
  switch (action.type) {
    case 'user/setName':
      return { ...state, name: action.payload };
    case 'user/setAge':
      return { ...state, age: action.payload };
    default:
      return state;
  }
}

/* action creators */
export const setName = (name: string): UserAction => ({ type: 'user/setName', payload: name });
export const setAge = (age: number): UserAction => ({ type: 'user/setAge', payload: age });
