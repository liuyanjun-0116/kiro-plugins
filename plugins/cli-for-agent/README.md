# CLI for Agents（Kiro 版）

一个 skill，总结了"让编码代理能可靠调用的 CLI"该怎么设计：先支持非交互参数、分层的 `--help` 并附示例、支持 stdin 和管道、快速失败且报错可操作、幂等、`--dry-run`、命令结构一致。

## 包含内容

| 类型 | 名称 | 说明 |
|:--|:--|:--|
| Skill | `cli-for-agents` | 设计或审查面向代理的 CLI |

## 安装

```powershell
# Windows PowerShell
robocopy kiro-plugins\plugins\cli-for-agent\.kiro <你的项目>\.kiro /E
```

```bash
# macOS / Linux
mkdir -p <你的项目>/.kiro && cp -R kiro-plugins/plugins/cli-for-agent/.kiro/. <你的项目>/.kiro/
```

也可以复制到 `~/.kiro` 全局使用，或在 Kiro IDE 的 Agent Steering & Skills 面板里用 **Import a skill** 导入 `plugins/cli-for-agent/.kiro/skills/cli-for-agents` 的 GitHub 地址。

## 使用

写 CLI、加子命令、写 `--help` 时 Kiro 会自动参考它；也可以直接输入 `/cli-for-agents`。

## 与上游的差异

只改了 frontmatter（补充 `license` 和 `metadata`），正文与上游一致。

## 来源与许可

移植自 [cursor/plugins/cli-for-agent](https://github.com/cursor/plugins/tree/main/cli-for-agent)（commit `398a4386`），原作者 Eric Zakariasson，MIT 许可，原始 LICENSE 保留在本目录。本移植非官方，与 Cursor 和原作者无关。
