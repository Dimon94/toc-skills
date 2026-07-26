/**
 * [INPUT]: 依赖 react 的 useState/useEffect，依赖 @toc-studio/domain 的 CHAIN_MAX_NODES
 * [OUTPUT]: 对外提供 App 根组件：展示服务端契约的最小验证界面
 * [POS]: apps/web/src 的根组件，证明 web 能真正消费 @toc-studio/domain 与 apps/server 的接口
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { useEffect, useState } from "react";
import { CHAIN_MAX_NODES, CHAIN_MIN_NODES } from "@toc-studio/domain";

interface ContractResponse {
  chain: { minNodes: number; maxNodes: number };
  eventTypes: string[];
}

// Walking Skeleton 阶段的证据：前端既能读取 domain 包的常量，
// 又能请求服务端端点，且服务端返回的值与前端 domain 常量相同——
// 这证明了三个包真的连通，而不是三个孤立的 TypeScript 项目。
export function App() {
  const [contract, setContract] = useState<ContractResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/contract")
      .then((res) => res.json() as Promise<ContractResponse>)
      .then(setContract)
      .catch((err) => setError(String(err)));
  }, []);

  if (error) return <p style={{ color: "red" }}>❌ {error}</p>;
  if (!contract) return <p>加载中...</p>;

  const matched =
    contract.chain.minNodes === CHAIN_MIN_NODES && contract.chain.maxNodes === CHAIN_MAX_NODES;

  return (
    <div style={{ padding: "2rem", fontFamily: "system-ui" }}>
      <h1>TOC Studio</h1>
      <h2>Walking Skeleton 验证</h2>
      <p>
        <strong>前端读取 domain：</strong> 逻辑链范围 {CHAIN_MIN_NODES}～{CHAIN_MAX_NODES} 节点
      </p>
      <p>
        <strong>服务端返回：</strong> 逻辑链范围 {contract.chain.minNodes}～
        {contract.chain.maxNodes} 节点
      </p>
      <p style={{ color: matched ? "green" : "red", fontWeight: "bold" }}>
        {matched
          ? "✓ 前后端 domain 同源，workspace 连通"
          : "✗ 前后端 domain 不一致，这不应该发生"}
      </p>
      <details>
        <summary>服务端事件类型清单（{contract.eventTypes.length} 种）</summary>
        <pre style={{ fontSize: "0.9em", background: "#f5f5f5", padding: "0.5rem" }}>
          {contract.eventTypes.join("\n")}
        </pre>
      </details>
    </div>
  );
}
