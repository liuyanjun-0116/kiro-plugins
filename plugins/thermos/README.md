# Thermos（Kiro 版）

针对当前分支改动的"热核级"代码审查：一路查 bug、破坏性改动、安全问题、开发体验回退和功能开关泄漏，另一路按严苛的可维护性标准审查结构、文件体积和分支复杂度。`/thermos` 会让两个审查子代理并行工作，再合并去重结果。

## 包含内容

| 类型 | 名称 | 说明 |
|:--|:--|:--|
| Skill | `thermo-nuclear-review` | 深度审查：bug、破坏性改动、安全、devex、功能开关泄漏 |
| Skill | `thermo-nuclear-code-quality-review` | 严苛的可维护性审查：code-judo、1000 行规则、意大利面式分支 |
| Skill | `thermos` | 并行调用两个子代理并汇总结论 |
| Agent | `thermo-nuclear-review-subagent` | 深度审查子代理（只读） |
| Agent | `thermo-nuclear-code-quality-review-subagent` | 代码质量审查子代理（只读） |

## 安装

把本目录下的 `.kiro` 合并到你项目根目录的 `.kiro`：

```powershell
# Windows PowerShell
robocopy kiro-plugins\plugins\thermos\.kiro <你的项目>\.kiro /E
```

```bash
# macOS / Linux
mkdir -p <你的项目>/.kiro && cp -R kiro-plugins/plugins/thermos/.kiro/. <你的项目>/.kiro/
```

想在所有项目里用，就把 `.kiro` 下的内容复制到 `~/.kiro`（Windows 为 `%USERPROFILE%\.kiro`）。

## 使用

在 Kiro 聊天里输入：

- `/thermos`：两路审查并行，输出合并后的结论
- `/thermo-nuclear-review` 或 `/thermo-nuclear-code-quality-review`：只跑其中一路

默认对比 `main...HEAD`，可以在命令后说明别的基准分支或 PR。如果分支有 PR 且装了 `gh`，深度审查会在独立审查结束后再读取 PR 讨论。

## 与上游的差异

- Cursor 的 `Task` 工具和 `subagent_type` 改为 Kiro 自定义代理（`.kiro/agents`），同一轮里调用两个子代理即可并行。
- 删除了 Kiro 不支持的 `disable-model-invocation` 字段，改为在描述中写明"只在用户明确调用时运行"。
- 子代理改为显式只读（`tools: ["read", "shell"]`），并通过 `resources` 加载对应 skill。
- 审查规则正文与上游一致。

## 来源与许可

移植自 [cursor/plugins/thermos](https://github.com/cursor/plugins/tree/main/thermos)（commit `398a4386`），原作者 Cursor，MIT 许可，原始 LICENSE 保留在本目录。本移植非官方，与 Cursor 无关。
