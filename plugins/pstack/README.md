# pstack（Kiro 移植版）

pstack 是 Lauren Tan（poteto）为 AI 编码代理整理的一套工作方式：一个总入口技能 `/poteto-mode` 按任务类型挑选剧本（playbook），逐步执行；其余技能负责理解代码（`/how`、`/why`、`/teach`）、设计（`/architect`、`/arena`）、并行执行（`/swarm`）、对抗式审查（`/interrogate`）、验证（`/create-verification-skill`、`/create-formal-verification-skill`）、留痕（`/show-me-your-work`）和写作规范（`/unslop`、`/technical-writing`），另有 24 条 `principle-*` 原则技能供代理在决策时引用。本目录把它转换成 Kiro 可直接使用的格式：每个技能是一个 `/<name>` 斜杠命令，子代理是 `.kiro/agents/` 下的自定义代理。

## 来源

- 原作者：Lauren Tan
- 上游：<https://github.com/cursor/plugins/tree/main/pstack>
- 移植基于上游提交 `398a4386fc824cb5e5aa538b156fccc93c73857a`

这是非官方移植，与 Cursor 公司及原作者均无关联，也未获得其认可。问题请在本仓库反馈，不要提交到上游。

## 安装

把本目录下的 `.kiro` 文件夹复制到项目根目录（只对该项目生效），或复制到 `~/.kiro`（对所有工作区生效）。如果目标位置已有 `.kiro` 文件夹，合并即可，同名文件会被覆盖。

Windows PowerShell：

```powershell
# 项目级：在项目根目录执行，<pstack> 换成本目录的路径
robocopy <pstack>\.kiro .\.kiro /E

# 全局
robocopy <pstack>\.kiro "$HOME\.kiro" /E
```

macOS / Linux：

```bash
# 项目级：在项目根目录执行
mkdir -p .kiro && cp -R <pstack>/.kiro/. .kiro/

# 全局
mkdir -p ~/.kiro && cp -R <pstack>/.kiro/. ~/.kiro/
```

装好后在 Kiro 聊天里输入 `/poteto-help` 了解用法，或先运行 `/setup-pstack`。

部分脚本有额外依赖：`poteto-mode` 的 `scripts/watch-pr/watch-pr` 需要 [Bun](https://bun.sh) 和 GitHub CLI（`gh`）；`scripts/worktree-audit.sh` 和 `show-me-your-work/scripts/log.sh` 需要 bash（Windows 上用 Git Bash 或 WSL）。

## 技能

| 技能 | 说明 |
|---|---|
| `architect` | 写代码前先勾画类型、签名和模块结构，并在实现过程中持续把关 |
| `arena` | 让多个候选并行做同一任务，选出底稿，再把其余候选的长处嫁接进来 |
| `automate-me` | 把用户的工作习惯整理成个人专属的 `<名字>-mode` 技能 |
| `benchmark-checklist` | 在汇报或依据性能数据行动之前，逐项核查这次测量是否可信 |
| `blast-radius` | 找出改动在 diff 之外可能破坏的地方，并用真实运行证明安全 |
| `bro` | 用不带术语的大白话重述上一条消息 |
| `correct` | 找出代理在本仓库反复犯的错，用架构、类型、lint 或测试让它无法再犯 |
| `create-formal-verification-skill` | 为最需要的代码生成项目内的形式化验证技能（模型检查、证明等） |
| `create-verification-skill` | 生成项目内的验证技能，让代理像用户一样驱动应用并留下证据 |
| `figure-it-out` | 没有现成剧本时，为大型迁移或无人值守的工作设计一套可审计的流程 |
| `how` | 解释某块代码如何运作、新代码该放在哪里 |
| `in-your-own-words` | 用自己的话复述用户的目标和要解决的问题 |
| `interrogate` | 让多个对抗者尝试攻破改动或设计，只保留经运行证实的问题 |
| `ketchup` | 用白话和小图向用户汇报本次对话中自上条消息以来的变化，并列出待决事项 |
| `ketchup-video` | 同 `ketchup`，但用带字幕的幻灯片短视频呈现 |
| `maintain-formal-verification-skill` | 代码变动后让形式化验证重新与代码一致，并判断失败是验证漂移还是真 bug |
| `maintain-verification-skill` | 定期核对验证技能和功能地图是否仍与应用相符 |
| `make-bot-ui` | 构建通过 webhook 唤醒 Grok Bot 的页面（依赖 Cursor 托管功能，仅供参考，见下文） |
| `no-comments` | 调用 Comment Sicko 子代理清理注释，并处理它的结论 |
| `poteto-help` | pstack 使用指南：安装、`/poteto-mode`、按场景挑技能 |
| `poteto-mode` | 总入口：按任务匹配剧本，委派子代理，验证结果，按 poteto 的风格回复 |
| `principle-attack-the-premise` | 同一前提下的多次修复都失败时，先直接检验这个前提 |
| `principle-boundary-discipline` | 校验和错误处理集中在系统边界，内部逻辑保持纯净 |
| `principle-build-the-lever` | 非简单工作先造工具（脚本、codemod、生成器），不手工硬做 |
| `principle-encode-lessons-in-structure` | 同一条指示写第二遍时，改用 lint、检查或脚本固化下来 |
| `principle-exhaust-the-design-space` | 无先例的设计先做 2 到 3 个原型对比再定 |
| `principle-experience-first` | 产品取舍时优先用户体验，而不是实现方便 |
| `principle-explain-the-number` | 相信或汇报一个测量数字之前，先弄清是什么在限制它 |
| `principle-fix-root-causes` | 调试时追溯到最早出错的位置并在那里修复 |
| `principle-foundational-thinking` | 写逻辑前先把数据结构和核心类型定对 |
| `principle-guard-the-context-window` | 大块输出交给子代理处理，主线程只保留摘要 |
| `principle-laziness-protocol` | 倾向删除，选能解决问题的最小改动 |
| `principle-make-operations-idempotent` | 让命令和流程在崩溃、重试后收敛到同一结果 |
| `principle-migrate-callers-then-delete-legacy-apis` | 引入新 API 时同一批次迁移调用方并删除旧 API |
| `principle-minimize-reader-load` | 减少读者需要追踪的层级和隐藏状态 |
| `principle-model-the-domain` | 用状态机、类型模型等结构表达领域，而不是散落的条件判断 |
| `principle-never-block-on-the-human` | 可逆的工作直接做，不停下来问"要不要做" |
| `principle-outcome-oriented-execution` | 分阶段重写时直奔目标架构，不保留临时兼容层 |
| `principle-prove-it-works` | 宣布完成前用真实产物验证，而不是"能编译" |
| `principle-redesign-from-first-principles` | 加入新需求时按"一开始就有它"的思路重新设计 |
| `principle-separate-before-serializing-shared-state` | 并发写同一资源时先消除共享，再考虑串行化 |
| `principle-sequence-verifiable-units` | 把工作拆成每步都可验证的小单元，逐个验证 |
| `principle-subtract-before-you-add` | 先删掉无用代码，再在更简单的基础上添加 |
| `principle-test-behavior-not-implementation` | 测试断言用户可观察到的行为，而不是内部实现 |
| `principle-type-system-discipline` | 让非法状态无法表示，在边界解析外部数据 |
| `recall` | 从聊天记录、实时状态和共享记录中重建近期工作上下文 |
| `reflect` | 从当前对话中提炼长期有效的经验，落实为对现有技能的修改 |
| `reframe` | 教用户所做之事的专业术语，并用这些术语重写描述 |
| `setup-pstack` | 为各角色选择模型和推理预算，写入 `~/.kiro/steering/pstack-models.md` |
| `sharpen` | 把任务改得更深而不是更大，然后重写提示词 |
| `show-me-your-work` | 为长时间或无人值守的工作维护一份 TSV 决策日志 |
| `swarm` | 并行派出 N 个工作者，汇总成一份报告 |
| `tdd` | 用户明确要求或有便宜的本地测试时，先写失败的测试再修 |
| `teach` | 调用 `how` 和 `why`，把一块工作讲清楚，让人真正理解 |
| `technical-writing` | 分层的技术写作规范，用于文档、RFC、PR 描述和提交信息 |
| `typescript-best-practices` | 编写或修改 `.ts` / `.tsx` 文件时遵循的 TypeScript 规则 |
| `unslop` | 去掉文字中的 AI 腔 |
| `why` | 从提交和 PR 讨论等记录中解释代码为何如此设计 |

## 自定义代理

| 代理 | 说明 |
|---|---|
| `poteto-agent` | `/poteto-mode` 委派任务时使用的子代理，开工前完整阅读 `poteto-mode` 技能 |
| `comment-sicko` | 痛恨注释的审查者，删除多余注释并标出需要重构的符号，由 `/no-comments` 调用 |

两者都通过 Kiro 的子代理机制按名称调用。

## 与上游的差异

**未移植**

- `statechart` 技能：依赖 Bun、Lean、TLA+/Java 工具链以及约 1.5MB 的测试语料，未包含。需要时请使用上游版本：<https://github.com/cursor/plugins/tree/main/pstack/skills/statechart>。
- `automations/benny`：属于 Cursor Automations 产品，未包含。
- `docs/`（使用指南和配图）：未包含，请阅读上游：<https://github.com/cursor/plugins/tree/main/pstack/docs>。技能中指向 `docs/` 和上游 `README.md` 的相对链接在本移植中无法打开，`poteto-help` 已注明改读上游公开副本。
- `assets/logo.png`、`.gitignore`、`plugin.json`、`.cursor-plugin/plugin.json`。
- 测试文件：`poteto-mode/scripts/watch-pr/` 下的 `*.test.ts`、`fakes.test-helper.ts`、`types.compile.ts`。因此 `package.json` 里的 `bun test` 在本移植中没有测试可跑。
- `poteto-mode/scripts/bun.lock` 保留了，因为 `bootstrap.ts` 在首次运行 `watch-pr` 时会读取它并执行 `bun install --frozen-lockfile`。

**Frontmatter 调整**

- 删除 Cursor 专用字段 `disable-model-invocation`、`icon`、`color`、`paths`。原来设置了 `disable-model-invocation: true` 的技能，在 `description` 末尾加了一句 "Only run when the user explicitly invokes /<name> or asks for it by name."。
- `typescript-best-practices` 原有的 `paths: ["**/*.ts", "**/*.tsx"]` 已删除。Kiro 技能不支持按文件匹配加载，如需要可自行创建 `inclusion: fileMatch` 的 steering 文件。
- 每个技能新增 `license: MIT` 和 `metadata`（`upstream`、`original-author`）。`poteto-mode` 和 `show-me-your-work` 新增 `compatibility` 字段，说明脚本依赖。
- 代理删除了 `model`（原为 Cursor 模型名）和 `is_background`，补充了 Kiro 的 `tools` 和 `resources`。

**措辞调整**

- `Task` 工具、`subagent_type`、`run_in_background: true` 改为"调用某某子代理（Kiro 自定义代理），同一轮发起多个即可并行"；`generalPurpose` 改为 Kiro 的 `general-task-execution`；`readonly: true` 改为在任务说明里要求子代理不修改文件。
- `.cursor/skills/` 改为 `.kiro/skills/`；`~/.cursor/rules/pstack-models.mdc`（`alwaysApply: true`）改为 Kiro 全局 steering 文件 `~/.kiro/steering/pstack-models.md`（`inclusion: always`）。
- Cursor Custom Mode 改为"切换到一个通过 `resources` 加载 `poteto-mode` 的 Kiro 自定义代理"；安装说明从 `/add-plugin` 改为复制 `.kiro` 文件夹；Cursor Plan Mode 改为 Kiro specs。
- BugBot 作为第三方 PR 审查机器人保留（`watch-pr` 脚本按 GitHub 账号 `cursor` 识别它的评论，代码未改），表述为 "PR review bots such as BugBot"。

**Kiro 中不可用、已标注的 Cursor 功能**

- 按调用指定模型：Kiro 子代理工具没有 `model` 参数，子代理使用其自定义代理文件中的 `model` 字段，未设置则继承父代理模型。`poteto-mode`、`setup-pstack`、`arena`、`swarm` 中的模型名仍是上游的 Cursor 模型名，已加注说明，需要用户自行在 `.kiro/agents/*.md` 中设置 `model`。
- 子代理恢复（resume）和后台运行：Kiro 子代理同步执行、不能恢复，相关段落已注明改用新的子代理接手。
- Cursor Cloud Agents（`environment: "cloud"`、`cloud_base_branch`）：`swarm`、`shipping`、`autopilot-full` 中已标注，改为本地子代理各用独立 worktree。
- `/loop`、`/create-skill`、Cursor Projects 的 Project worker：标注为 Cursor-only。
- Cursor 对话记录目录（`~/.cursor/projects/*/agent-transcripts`）：Kiro 没有公开的对应路径。`recall`、`automate-me`、`show-me-your-work`、`session-pickup`、`eval` 改为只读取系统提示或用户指定的记录目录，没有就跳过；`worktree-audit.sh` 改为通过环境变量 `PSTACK_TRANSCRIPTS_DIR` 指定，未设置时 `LAST_CHAT` 列显示 `-`。
- `make-bot-ui`：整个技能依赖 Cursor 托管的机器人（`update_state`、`SendToUser`、Cursor Automations webhook），在 Kiro 中不可用，原样保留供参考，并在正文开头加了说明。
- `cursor-team-kit` 插件里的 `/deslop`、`control-ui`、`control-cli` 不在本移植中，相关步骤已注明。

## 许可

MIT。`LICENSE` 文件是上游 pstack 的原始许可证（Copyright (c) 2026 Lauren Tan），未做修改。
