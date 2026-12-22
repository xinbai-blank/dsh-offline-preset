# dsh-offline-preset

给 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（DSH）加一个 agent 预设（“模式”）：**标准（无联网·无子代理）**，即内置 `standard` 模式去掉联网工具与全部 subagent 能力后的版本。

- 预设 id：`standard-offline`
- 显示名：标准（无联网·无子代理）
- 排序：`order: 5`（排在内置的 standard / ptc / minimal / cordis 之后，纯可选，不改默认）

## 与标准模式的差异

| 删除项 | 影响 |
|---|---|
| `@deepseek-ai/dsh-tool-web` 插件行 | 没有 `web_search` / `web_fetch`，系统提示中也不会出现联网引导 |
| `delegation` 组（`dsh-tool-subagent-control`、spawn/fork 两个 `dsh-tool-subagent`、`dsh-workflow-ptc`、`dsh-tool-workflow`） | 没有 `subagent` / `subagent_fork` / `workflow`，也没有 `list_agents` / `send_message` / `wait_agent`，不能创建或访问任何子代理 |

其余插件（平台条件的 bash/pwsh、文件读写与搜索、jobs、schedule、skill、goal、plan mode、compaction、ask-user、todo、present、office、plugin-manager 等）与标准模式逐行一致。

## 为什么是“复制”而不是“继承”

`@deepseek-ai/dsh-agent-preset` 的声明只有 `id / name / description / order / plugins`，DSH 没有预设继承机制。所以本包完整复述了内置 `standard` 的 plugins 列表，只删了上面两处。代价是 DSH 升级后若内置 `standard` 有变化，本包不会自动跟随——见“维护”。

## 安装

从 npm 安装：

```bash
dsh plugin add dsh-plugin-offline-preset
```

也可以直接从 GitHub 安装（`#<ref>` 可锁定分支 / 标签 / 提交）：

```bash
dsh plugin add github:xinbai-blank/dsh-offline-preset
```

安装后，新建会话的“模式”列表末尾会出现 **标准（无联网·无子代理）**。它不会自动成为默认模式。

注意：

- 只对新会话生效；已打开的会话保留它启动时的模式。
- 同一个 profile 里不能同时有两个声明 `standard-offline` 的 bundle（例如旧的本地 link 安装），否则报 `Duplicate agent preset: standard-offline`。
- 默认模式由 `agent-preset-registry` 的 `selectedDefault`（设置 → 通用 → 默认模式）决定，本包不碰它。

## 仓库内容

- `cordis.patch.yml` — 包的全部实质：`- insert:` 一条 `@deepseek-ai/dsh-agent-preset` 行
- `package.json` — `dsh.bundle.patch` 指向补丁；`engines.dsh` 声明已验证的 DSH 版本
- `tools/check.mjs` — 无依赖自检（声明存在、两处删除没有回退、插件行数正常）
- `.github/workflows/check.yml` — CI 运行上述自检

## 维护：DSH 升级后同步内置标准模式

1. 找到新版 DSH 里的 `...\@deepseek-ai\dsh-web-app\presets\standard.patch.yml`（Windows 通常在 `%LOCALAPPDATA%\nvm\installs\<node>\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-web-app\presets\`）。
2. 把其中 `config.plugins` 整段抄到本仓库 `cordis.patch.yml` 的 `config.plugins`，`!!js` 表达式原样保留。
3. 抄的时候删掉两处：`- id: tool-web` 那条、`- id: delegation` 整组（含 `workflowEngine` isolate）。
4. 把 `package.json` 的 `engines.dsh` 更新为已验证的版本（不匹配时 DSH 会阻止安装 / 激活）。
5. 跑 `node tools/check.mjs`，通过后提交。
6. 已安装该 bundle 的 profile 需要重新安装（或重启 DSH）才能读到新内容。

## 许可

MIT，见 [LICENSE](LICENSE)。`cordis.patch.yml` 的插件列表复述自 `@deepseek-ai/dsh-web-app` 内置的 standard 预设（MIT License, Copyright (c) 2026 DeepSeek），并做了上述删改。
