# Playwright Power

通过微软的 [Playwright MCP](https://github.com/microsoft/playwright-mcp) 让 Kiro 操作真实浏览器：打开页面、点击、填表、获取无障碍快照和截图，跑端到端检查。

## 前提

- 本机安装 [Node.js](https://nodejs.org/)，且 `npx` 在 PATH 里。服务器通过 `npx -y @playwright/mcp@latest` 在本地启动。
- 第一次运行会下载 Playwright 的浏览器文件，需要联网，可能要等一分钟左右。
- 不需要任何账号或令牌。

## 安装

Kiro IDE：Powers 面板 → **Add Custom Power** → **Import power from a repository URL**，填入：

```
https://github.com/liuyanjun-0116/kiro-plugins/tree/main/powers/playwright
```

Kiro CLI：克隆本仓库后执行 `kiro-cli powers install <本地路径>/powers/playwright`。

也可以把下面的配置合并进 `.kiro/settings/mcp.json` 或 `~/.kiro/settings/mcp.json`：

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["-y", "@playwright/mcp@latest"]
    }
  }
}
```

## 来源与许可

改编自 [cursor/plugins/third_party/playwright](https://github.com/cursor/plugins/tree/main/third_party/playwright)（commit `398a4386`），原作者 Cursor，MIT 许可，原始 LICENSE 保留在本目录。改动：清单改为 Agent Plugins 格式（Kiro Power），文档改为中文并补充 Kiro 安装方法。本项目非官方，与 Cursor 和微软无关。
