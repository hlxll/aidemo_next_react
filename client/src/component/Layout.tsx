// import { useMemo, useState, useTransition } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import ErrorExecution from './ErrorExection';
import { ThemeContext } from './ContextVal';
import WebSocketService from '../utils/websocket.ts';
import { useEffect } from 'react';
const navItems = [
  { to: '/main', label: 'FAQ 助手' },
  { to: '/addEmbedd', label: '入库 Embedding' },
];

/** 造一批数据，模拟“渲染很重”的列表 */
// const ALL_ITEMS = Array.from({ length: 3000 }, (_, i) => `条目 ${i + 1}`);

/** 所有页面共用的外壳：顶部导航 + <Outlet /> 渲染当前路由匹配到的页面 */
export default function Layout() {

  // 输入框的值：紧急更新，必须立刻回显，不能卡
  // const [input, setInput] = useState('');
  // 列表过滤用的关键字：非紧急更新，可以延后
  // const [keyword, setKeyword] = useState('');
  // isPending：transition 还没渲染完时为 true；startTransition 本身返回 void
  // const [isPending, startTransition] = useTransition();

  // const filtered = useMemo(
  //   () => ALL_ITEMS.filter((item) => item.includes(keyword)),
  //   [keyword],
  // );

  // const onChange = (value: string) => {
  //   setInput(value); // ① 紧急：输入框立刻响应
  //   // ② 非紧急：列表重渲染放到后台，被新的输入打断时会丢弃旧计算
  //   startTransition(() => {
  //     setKeyword(value);
  //   });
  // };

  return (
    <ErrorExecution>
      <div style={{ maxWidth: 600, margin: '40px auto', padding: 20 }}>
        <ThemeContext value={{ theme: 'light' }}>
          <nav className="navBar">
            {navItems.map((it) => (
              <NavLink
                key={it.to}
                to={it.to}
                // end: "/" 只在精确匹配时才高亮，否则任何路径都会命中 "/"
                end={it.to === '/main'}
                className={({ isActive }) => (isActive ? 'nav-active' : '')}
              >
                {it.label}
              </NavLink>
            ))}
          </nav>
        </ThemeContext>
        {/* useTransition 演示：输入优先，3000 条列表的过滤放到低优先级 */}
        {/* <div style={{ margin: '12px 0', border: '1px solid #ddd', borderRadius: 8, padding: 12 }}>
          <strong>useTransition 演示</strong>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8 }}>
            <input
              placeholder="输入数字过滤 3000 条数据"
              value={input}
              onChange={(e) => onChange(e.target.value)}
            />
            {isPending && <span style={{ color: '#888' }}>列表更新中…</span>}
          </div>
          <div style={{ maxHeight: 120, overflow: 'auto', marginTop: 8, fontSize: 12, color: '#666' }}>
            {filtered.slice(0, 50).map((item) => (
              <div key={item}>{item}</div>
            ))}
            <div>共 {filtered.length} 条（只显示前 50）</div>
          </div>
        </div> */}
        <Outlet />
      </div>
    </ErrorExecution>

  );
}
