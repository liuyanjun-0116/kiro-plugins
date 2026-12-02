# kiro-plugins

一组移植到 [Kiro](https://kiro.dev) 的代理工作流和 MCP 集成：代码审查、顾问模型、迭代循环、记忆更新、严谨开发流程等。内容精选自 Cursor 官方插件仓库 [cursor/plugins](https://github.com/cursor/plugins)，已改写成 Kiro 的 skills、custom agents、hooks 和 Powers 格式。

> **非官方项目。** 本仓库由个人维护，与 Cursor（Anysphere）、Kiro、AWS 以及各插件原作者均无关联。

## 插件列表

### 工作流插件（`plugins/`，复制 `.kiro` 目录安装）

| 插件 | 内容 | 说明 | 需要 Node.js |
|:--|:--|:--|:--:|
| [thermos](plugins/thermos/) | 3 skills、2 agents | 两路并行的严格分支审查：bug/安全 + 代码质量 | 否 |
| [advisor](plugins/advisor/) | 1 skill、1 agent、2 hooks | 关键节点咨询更强的模型，拿到结论再继续 | 提醒功能需要 |
| [ralph-loop](plugins/ralph-loop/) | 3 skills、1 hook | 同一提示词反复执行，直到任务完成 | 是 |
| [continual-learning](plugins/continual-learning/) | 1 skill、1 agent、1 hook | 把用户偏好和项目事实沉淀进 `AGENTS.md` | 自动提醒需要 |
| [cli-for-agent](plugins/cli-for-agent/) | 1 skill | 设计让代理能可靠调用的 CLI | 否 |
| [teaching](plugins/teaching/) | 2 skills | 学习路线规划和复盘 | 否 |
| [pstack](plugins/pstack/) | 58 skills、2 agents | Lauren Tan 的严谨开发工作流：先想透再动手 | 部分脚本需要 Bun |

### MCP Powers（`powers/`，用 Kiro Powers 面板导入）

| Power | 说明 | 鉴权 |
|:--|:--|:--|
| [github](powers/github/) | 仓库、issue、PR、Actions | 个人访问令牌（环境变量） |
| [playwright](powers/playwright/) | 操作真实浏览器、截图、端到端测试 | 无，本地运行 |
| [feishu](powers/feishu/) | 飞书文档、消息、群组 | 飞书 OAuth 登录 |

## 安装

先克隆本仓库：

```bash
git clone https://github.com/liuyanjun-0116/kiro-plugins.git
```

### 工作流插件

把插件目录里的 `.kiro` 合并到你项目根目录的 `.kiro`。以 thermos 为例：

```powershell
# Windows PowerShell
robocopy kiro-plugins\plugins\thermos\.kiro <你的项目>\.kiro /E
```

```bash
# macOS / Linux
mkdir -p <你的项目>/.kiro && cp -R kiro-plugins/plugins/thermos/.kiro/. <你的项目>/.kiro/
```

只含 skills 和 agents 的插件（thermos、cli-for-agent、teaching、pstack）也可以复制到 `~/.kiro` 全局使用。带 hooks 的插件（advisor、ralph-loop、continual-learning）要装在项目里，因为钩子命令用的是项目内的相对路径。

装好后在 Kiro 聊天里输入 `/` 就能看到对应的 skill 命令。

### MCP Powers

Kiro IDE：Powers 面板 → **Add Custom Power** → **Import power from a repository URL**，填入对应子目录地址，例如：

```
https://github.com/liuyanjun-0116/kiro-plugins/tree/main/powers/playwright
```

每个 Power 的 README 里也给出了直接写进 `.kiro/settings/mcp.json` 的配置。

## 关于钩子

advisor、ralph-loop、continual-learning 的钩子用 Node.js 重写（上游是 bash + jq 或 Bun），所以在 Windows 上不需要 Git Bash。它们利用 Kiro Stop 钩子的 `{"decision":"block","reason":"..."}` 输出让代理继续工作，对应 Cursor 的 `followup_message`。脚本在任何出错的情况下都以退出码 0 结束，避免意外触发额外的对话轮次。

## 与上游的主要差异

- 文件格式：Cursor 插件清单（`.cursor-plugin/plugin.json`）换成 Kiro 的目录结构（`.kiro/skills`、`.kiro/agents`、`.kiro/hooks`）或 Agent Plugins 格式的 Power。
- Skill frontmatter：删除 Kiro 不支持的字段（`disable-model-invocation`、`icon`、`color`、`paths`），补充 `license` 和 `metadata.upstream`。
- 子代理：Cursor 的 `Task` 工具、`subagent_type`、`run_in_background`、resume 改为 Kiro 自定义代理和子代理调用。
- Cursor 独有功能（Cloud Agents、Automations、Custom Modes、对话记录目录等）改为最接近的 Kiro 做法，或在文中标注"仅 Cursor 可用"。
- 每个插件 README 的"与上游的差异"一节列出了具体改动。

## 没有收录的内容

上游还有 100 多个插件，这里只收录了与编辑器关系较小、在 Kiro 里能正常工作的部分。依赖 Cursor 平台的插件（cursor-sdk、origin-apps、orchestrate、pr-review-canvas、docs-canvas 等）没有移植。pstack 中依赖 Lean/TLA+ 工具链的 `statechart` skill 也没有移植。

## 来源与许可

- 上游：[cursor/plugins](https://github.com/cursor/plugins)，基于 commit `398a4386fc824cb5e5aa538b156fccc93c73857a`（2026-12-01）。
- 各插件目录都保留了原始的 `LICENSE` 文件（MIT）。版权归属详见 [NOTICE.md](NOTICE.md)。
- 本仓库整体以 MIT 许可发布，见 [LICENSE](LICENSE)。

欢迎提 issue 和 PR。
