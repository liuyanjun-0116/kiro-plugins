# Continual Learning（Kiro 版）

从对话中提炼长期有效的用户偏好和项目事实，增量写进项目根目录的 `AGENTS.md`。Kiro 每个会话都会自动加载 `AGENTS.md`，所以学到的内容在之后的对话里直接生效。

## 包含内容

| 类型 | 名称 | 说明 |
|:--|:--|:--|
| Skill | `continual-learning` | 从当前对话里提炼候选条目，交给子代理合并 |
| Agent | `agents-memory-updater` | 把候选条目合并进 `AGENTS.md`：原地更新、去重、每节最多 12 条 |
| Hook | `continual-learning-stop` | 每隔一段时间提醒代理执行一次 |

`AGENTS.md` 里只会写这两节，都是纯列表：

- `## Learned User Preferences`
- `## Learned Workspace Facts`

## 前提

- 钩子需要 [Node.js](https://nodejs.org/)。没有 Node 时可以手动输入 `/continual-learning`。
- 必须装在**项目**里。

## 安装

```powershell
# Windows PowerShell
robocopy kiro-plugins\plugins\continual-learning\.kiro <你的项目>\.kiro /E
```

```bash
# macOS / Linux
mkdir -p <你的项目>/.kiro && cp -R kiro-plugins/plugins/continual-learning/.kiro/. <你的项目>/.kiro/
```

建议把 `.kiro/hooks/state/` 加进 `.gitignore`。

## 触发频率

默认至少过 10 轮对话、且距上次执行至少 120 分钟才会提醒一次。可以用环境变量调整（需在启动 Kiro 前设置）：

- `CONTINUAL_LEARNING_MIN_TURNS`
- `CONTINUAL_LEARNING_MIN_MINUTES`

## 与上游的差异

- 上游从 `~/.cursor/projects/.../agent-transcripts/` 读取历史对话记录。Kiro 没有公开的对话记录目录，所以改为由主代理从**当前对话**里提炼候选条目，再交给子代理合并。因此也去掉了对话记录索引文件。
- Bun + TypeScript 钩子改写为 Node 脚本，去掉了 trial 模式和"对话记录是否更新"的判断，只保留轮数和时间间隔两个阈值。
- `followup_message` 改为 Kiro Stop 钩子的 `{"decision":"block","reason":...}`。
- 状态文件从 `.cursor/hooks/state/` 改为 `.kiro/hooks/state/`。

## 来源与许可

移植自 [cursor/plugins/continual-learning](https://github.com/cursor/plugins/tree/main/continual-learning)（commit `398a4386`），原作者 Eric Zakariasson，MIT 许可，原始 LICENSE 保留在本目录。本移植非官方，与 Cursor 和原作者无关。
