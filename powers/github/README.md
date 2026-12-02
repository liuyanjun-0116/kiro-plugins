# GitHub Power

通过 GitHub 官方的远程 MCP 服务器（`https://api.githubcopilot.com/mcp/`），让 Kiro 操作仓库、issue、PR、代码搜索和 Actions。所有操作的权限都以你提供的个人访问令牌为上限。

## 1. 创建个人访问令牌（PAT）

1. 打开 https://github.com/settings/tokens 。
2. 推荐创建 **fine-grained** 令牌，只授权需要的仓库。
3. 只勾选代理需要的权限，常见的有 Contents、Issues、Pull requests、Actions（fine-grained 令牌必须带 Metadata）。
4. 设置过期时间，生成后复制。

## 2. 设置环境变量

令牌通过环境变量 `GITHUB_PERSONAL_ACCESS_TOKEN` 传入，**不要写进任何文件或提交到仓库**。

```powershell
# Windows：为当前用户永久设置，之后重启 Kiro
[Environment]::SetEnvironmentVariable("GITHUB_PERSONAL_ACCESS_TOKEN", "<你的令牌>", "User")
```

```bash
# macOS / Linux：写进 ~/.zshrc 或 ~/.bashrc
export GITHUB_PERSONAL_ACCESS_TOKEN="<你的令牌>"
```

Kiro IDE 首次展开 `${GITHUB_PERSONAL_ACCESS_TOKEN}` 时会弹窗，需要在 "Mcp Approved Env Vars" 设置里批准这个变量。

## 3. 安装

Kiro IDE：Powers 面板 → **Add Custom Power** → **Import power from a repository URL**，填入：

```
https://github.com/liuyanjun-0116/kiro-plugins/tree/main/powers/github
```

Kiro CLI：克隆本仓库后执行 `kiro-cli powers install <本地路径>/powers/github`。

不想用 Power 的话，也可以把下面的配置合并进 `.kiro/settings/mcp.json`（项目级）或 `~/.kiro/settings/mcp.json`（全局）：

```json
{
  "mcpServers": {
    "github": {
      "url": "https://api.githubcopilot.com/mcp/",
      "headers": { "Authorization": "Bearer ${GITHUB_PERSONAL_ACCESS_TOKEN}" }
    }
  }
}
```

## 安全提示

令牌一旦泄露，立刻到 GitHub Settings 里撤销并重新生成。

## 来源与许可

改编自 [cursor/plugins/third_party/github](https://github.com/cursor/plugins/tree/main/third_party/github)（commit `398a4386`），原作者 Cursor，MIT 许可，原始 LICENSE 保留在本目录。改动：清单改为 Agent Plugins 格式（Kiro Power），MCP 配置改为 `streamable-http` 类型，文档改为中文并补充 Kiro 安装方法。本项目非官方，与 Cursor 和 GitHub 无关。
