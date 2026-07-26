/**
 * [INPUT]: 依赖 react-dom/client 的 createRoot，依赖 ./App.tsx 的 App
 * [OUTPUT]: 对外提供前端进程入口，挂载 React 根
 * [POS]: apps/web/src 的唯一副作用入口，业务组件在 App.tsx 开始
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";

const el = document.getElementById("root");
if (!el) throw new Error("#root not found");

createRoot(el).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
