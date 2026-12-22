# dsh-offline-preset

An agent preset ("mode") for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (DSH): **Standard (no web, no subagents)** — the built-in `standard` preset with web tools and every subagent capability removed.

- Preset id: `standard-offline`
- Display name: 标准（无联网·无子代理）
- Order: `5` (after the built-in standard / ptc / minimal / cordis, optional only; never changes the default)

## Differences from the built-in standard mode

| Removed | Effect |
|---|---|
| the `@deepseek-ai/dsh-tool-web` row | no `web_search` / `web_fetch`, and no web guidance in the system prompt |
| the whole `delegation` group (`dsh-tool-subagent-control`, the spawn and fork `dsh-tool-subagent` rows, `dsh-workflow-ptc`, `dsh-tool-workflow`) | no `subagent` / `subagent_fork` / `workflow`, no `list_agents` / `send_message` / `wait_agent`: the mode can neither create nor reach a subagent |

Every other plugin row (platform-conditional bash/pwsh, file read/write and search, jobs, schedule, skill, goal, plan mode, compaction, ask-user, todo, present, office, plugin-manager, …) matches `standard` line for line.

## Copy, not inheritance

`@deepseek-ai/dsh-agent-preset` accepts only `id / name / description / order / plugins`; DSH has no preset inheritance. So this bundle restates the built-in `standard` plugin list verbatim minus the two removals above. The cost: after a DSH upgrade that changes `standard`, this bundle does not follow automatically — see Maintenance.

## Install

Install from npm:

```bash
dsh plugin add dsh-plugin-offline-preset
```

Or directly from GitHub (`#<ref>` pins a branch / tag / commit):

```bash
dsh plugin add github:xinbai-blank/dsh-offline-preset
```

After installing, new sessions offer **标准（无联网·无子代理）** at the end of the mode list. It never becomes the default preset by itself.

Notes:

- Only new sessions are affected; an open session keeps the preset it started with.
- Do not install it beside another bundle that declares `standard-offline` (e.g. an older local link install): DSH reports `Duplicate agent preset: standard-offline`.
- The default preset is not part of any preset: `agent-preset-registry` `selectedDefault` (Settings → General → default mode) decides it, and this bundle does not touch it.

## Repository layout

- `cordis.patch.yml` — the whole substance: one `- insert:` row of `@deepseek-ai/dsh-agent-preset`
- `package.json` — `dsh.bundle.patch` points at the patch; `engines.dsh` names the verified DSH version
- `tools/check.mjs` — dependency-free self-check (declaration present, removals not reverted, sane plugin count)
- `.github/workflows/check.yml` — CI runs that self-check

## Maintenance: re-sync after a DSH upgrade

1. Open the new DSH's `...\@deepseek-ai\dsh-web-app\presets\standard.patch.yml` (on Windows usually under `%LOCALAPPDATA%\nvm\installs\<node>\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-web-app\presets\`).
2. Copy its `config.plugins` block into `config.plugins` here, keeping `!!js` expressions intact.
3. While copying, drop two things: the `- id: tool-web` row and the whole `delegation` group (including its `workflowEngine` isolate).
4. Bump `engines.dsh` in `package.json` to the verified version (a mismatch blocks install/activation).
5. Run `node tools/check.mjs`, then commit.
6. A profile that already has the bundle needs a reinstall (or a DSH restart) to pick up the new file.

## License

MIT — see [LICENSE](LICENSE). The plugin list in `cordis.patch.yml` restates the `standard` preset shipped in `@deepseek-ai/dsh-web-app` (MIT License, Copyright (c) 2026 DeepSeek), with the removals above.
