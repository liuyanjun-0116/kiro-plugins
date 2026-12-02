# Teaching（Kiro 版）

学习规划类 skill：根据现有基础和目标制定分阶段的学习路线，并在每个里程碑后复盘调整。

## 包含内容

| 类型 | 名称 | 说明 |
|:--|:--|:--|
| Skill | `create-learning-path` | 制定带里程碑和练习检查点的个性化学习路线 |
| Skill | `run-learning-retrospective` | 复盘学习进度，找出卡点，调整计划 |

## 安装

```powershell
# Windows PowerShell
robocopy kiro-plugins\plugins\teaching\.kiro <你的项目>\.kiro /E
```

```bash
# macOS / Linux
mkdir -p <你的项目>/.kiro && cp -R kiro-plugins/plugins/teaching/.kiro/. <你的项目>/.kiro/
```

这类 skill 和具体项目无关，更适合复制到 `~/.kiro` 全局使用。

## 使用

```text
/create-learning-path 我想用 8 周学会 LangGraph，每周 5 小时
/run-learning-retrospective
```

## 与上游的差异

- "Use Ask user tool" 改为直接在聊天里向用户提问（Kiro 没有这个工具）。
- 补充了 `license`、`metadata`，并扩写了 description，方便 Kiro 自动匹配。

## 来源与许可

移植自 [cursor/plugins/teaching](https://github.com/cursor/plugins/tree/main/teaching)（commit `398a4386`），原作者 Cursor，MIT 许可，原始 LICENSE 保留在本目录。本移植非官方，与 Cursor 无关。
