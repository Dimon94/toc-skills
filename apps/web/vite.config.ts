/**
 * [INPUT]: 依赖 vite 的 defineConfig，依赖 @vitejs/plugin-react 的 react 插件
 * [OUTPUT]: 对外提供 Vite 配置：React 插件、开发端口、/api 反向代理
 * [POS]: apps/web 的构建入口，把前端与 apps/server 在开发期缝合为同源，避免为 CORS 引入生产环境不需要的配置
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// 开发期把 /api 代理到服务端：前端代码里一律用相对路径请求，
// 于是"接口地址"不成为需要按环境切换的配置，也就不会漂移。
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8787",
        changeOrigin: true,
      },
    },
  },
});
