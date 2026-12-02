# Advisor（Kiro 版）

让主代理在关键节点咨询一个更强（或不同）的模型：做重大决策前、卡在同一个错误上时、宣布完成前。顾问是只读子代理，只给结论和建议，活还是主代理来干。

## 包含内容

| 类型 | 名称 | 说明 |
|:--|:--|:--|
| Skill | `advisor` | `/advisor` 命令和咨询流程 |
| Agent | `advisor-subagent` | 只读顾问子代理，返回 Verdict / Why / Recommendations / Risks |
| Hook | `advisor-mark-pending` | 代理写文件后记一个"有未审查改动"的标记 |
| Hook | `advisor-stop-nudge` | 一轮结束时如果有未审查改动，提醒一次做完成前咨询 |

## 前提

- 钩子需要 [Node.js](https://nodejs.org/)，且 `node` 在 PATH 里。没有 Node 时 skill 仍能用，只是没有结束时的提醒。
- 必须装在**项目**里（钩子命令用的是项目内的相对路径）。

## 安装

```powershell
# Windows PowerShell
robocopy kiro-plugins\plugins\advisor\.kiro <你的项目>\.kiro /E
```

```bash
# macOS / Linux
mkdir -p <你的项目>/.kiro && cp -R kiro-plugins/plugins/advisor/.kiro/. <你的项目>/.kiro/
```

建议把 `.kiro/advisor/` 加进 `.gitignore`。

## 设置顾问模型

顾问用的模型由 `.kiro/agents/advisor-subagent.md` 头部的 `model:` 字段决定，不写就和主代理用同一个模型。想要"更强的第二意见"，就填一个 Kiro 模型选择器里有的更强模型 ID，例如：

```yaml
---
name: advisor-subagent
model: <Kiro 模型 ID>
...
---
```

也可以直接在聊天里说 `/advisor <模型名>`，代理会帮你改这一行。

## 使用

```text
/advisor                  开启顾问模式
/advisor <模型>           开启并指定顾问模型
/advisor ask 这个迁移跑两次安全吗？
/advisor status
/advisor nudge off        关闭结束时提醒
/advisor off
```

## 与上游的差异

- 上游默认顾问是 Cursor 里的 Grok 4.6；Kiro 版不内置模型，改由代理文件的 `model:` 字段指定。
- Kiro 子代理不支持续接（resume），所以每次咨询都发送完整简报，并在简报里附上之前的结论。
- Kiro 没有公开的对话记录路径，去掉了把 transcript 交给顾问的部分。
- bash + jq 钩子改写为一个 Node 脚本，Windows/macOS/Linux 通用。Cursor 的 `afterFileEdit` 对应 Kiro 的 `PostToolUse`（匹配 `write` 类工具），`stop` 的 `followup_message` 对应 Kiro Stop 钩子的 `{"decision":"block","reason":...}`。
- 上游靠 `subagentStop` 钩子记日志和计数；Kiro IDE 没有这个触发器，改由 skill 在每次咨询后自己更新 `state.json` 和 `log.md`。
- 状态目录从 `.cursor/advisor/` 改为 `.kiro/advisor/`。

## 来源与许可

移植自 [cursor/plugins/advisor](https://github.com/cursor/plugins/tree/main/advisor)（commit `398a4386`），原作者 Cursor，MIT 许可，原始 LICENSE 保留在本目录。本移植非官方，与 Cursor 无关。
