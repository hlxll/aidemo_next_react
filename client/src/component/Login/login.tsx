import { useState } from "react";
import { UseAppDispatch } from "../../store";
import { setName } from "../../store/user";
import './index.css';
const Login = () => {
    const [Username, setUserName] = useState('');
    // hook 必须在组件函数体顶层调用，只调一次；不能放进事件回调里
    const dispatch = UseAppDispatch();
    const loginFun = () => {
        const trimmed = Username.trim();
        if (!trimmed) {
            alert('请输入用户名');
            return;
        }
        // 回调里只用 dispatch 发 action，不再调用任何 hook
        dispatch(setName(trimmed));
    }
  return (
    <div className='login'>
      <h1>登录</h1>
      <input type='text' placeholder='请输入用户名' value={Username} onChange={(e) => setUserName(e.target.value)} />
      <button onClick={loginFun}>登录</button>
    </div>
  );
};
export default Login;
