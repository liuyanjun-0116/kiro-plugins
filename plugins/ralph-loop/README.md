# Ralph Loop（Kiro 版）

让 Kiro 在一个自引用循环里反复执行同一个提示词，直到任务完成。每一轮代理都能看到自己上一轮留下的文件改动和 git 历史，然后接着改。这是 Geoffrey Huntley 提出的 [Ralph Wiggum 技巧](https://ghuntley.com/ralph/)。

## 包含内容

| 类型 | 名称 | 说明 |
|:--|:--|:--|
| Skill | `ralph-loop` | 启动循环 |
| Skill | `cancel-ralph` | 取消循环 |
| Skill | `ralph-loop-help` | 解释用法 |
| Hook | `ralph-loop-stop` | 每轮结束时把同一提示词再喂回去 |

## 前提

- 需要 [Node.js](https://nodejs.org/)，且 `node` 在 PATH 里。
- 必须装在**项目**里（钩子命令用的是项目内的相对路径）。

## 安装

```powershell
# Windows PowerShell
robocopy kiro-plugins\plugins\ralph-loop\.kiro <你的项目>\.kiro /E
```

```bash
# macOS / Linux
mkdir -p <你的项目>/.kiro && cp -R kiro-plugins/plugins/ralph-loop/.kiro/. <你的项目>/.kiro/
```

## 使用

```text
/ralph-loop "给 todos 做一个 REST API：CRUD、输入校验、测试全部通过。完成后输出 COMPLETE" --completion-promise "COMPLETE" --max-iterations 30
```

- `--max-iterations N`：最多跑 N 轮。**不写时默认 20**，明确写 0 才是无限。
- `--completion-promise "文本"`：完成信号。代理只有在任务真的完成时，才会创建 `.kiro/ralph/done` 并输出 `<promise>文本</promise>`。
- `/cancel-ralph`：随时停止。

提示词要写清楚可验证的完成标准，比如"测试全部通过"。"做好一点"这种目标没法验证。

## 与上游的差异

- bash + jq + perl 钩子改写为 Node 脚本，Windows 也能直接用。
- Cursor 用 `afterAgentResponse` 钩子从回复里找 `<promise>` 标签。Kiro IDE 的 Stop 钩子不一定带回复文本，所以改为代理完成时自己创建 `.kiro/ralph/done` 文件。如果 Stop 事件里有 `last_assistant_message`，脚本也会检查其中的 promise 标签。
- `followup_message` 改为 Kiro Stop 钩子的 `{"decision":"block","reason":...}`。
- 默认最大轮数从"无限"改为 20，防止失控。
- 状态目录从 `.cursor/ralph/` 改为 `.kiro/ralph/`。

## 来源与许可

移植自 [cursor/plugins/ralph-loop](https://github.com/cursor/plugins/tree/main/ralph-loop)（commit `398a4386`），原作者 Cursor，MIT 许可，原始 LICENSE 保留在本目录。本移植非官方，与 Cursor 无关。
