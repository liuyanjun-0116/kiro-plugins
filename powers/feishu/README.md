# 飞书 Power

通过飞书官方托管的 MCP 服务器（`https://mcp.feishu.cn/mcp`），让 Kiro 搜索、创建、读取和更新飞书文档，处理文档评论和文件，读取飞书群聊和消息。

## 鉴权

使用 MCP OAuth：首次连接时会弹出飞书登录。飞书支持动态客户端注册，不需要配置 App ID、App Secret、令牌或自定义请求头。所有操作都以登录用户的权限为上限，可以随时在飞书账号里撤销授权。

国际版 Lark Suite 账号请改用 `https://mcp.larksuite.com/mcp`，本 Power 只连接 `mcp.feishu.cn`。

## 安装

Kiro IDE：Powers 面板 → **Add Custom Power** → **Import power from a repository URL**，填入：

```
https://github.com/liuyanjun-0116/kiro-plugins/tree/main/powers/feishu
```

Kiro CLI：克隆本仓库后执行 `kiro-cli powers install <本地路径>/powers/feishu`。

也可以把下面的配置合并进 `.kiro/settings/mcp.json` 或 `~/.kiro/settings/mcp.json`：

```json
{
  "mcpServers": {
    "feishu": {
      "url": "https://mcp.feishu.cn/mcp"
    }
  }
}
```

## 能做什么

| 类别 | 能力 |
| --- | --- |
| 文档 | 搜索、创建、读取、更新文档，文档评论，列出文档 |
| 消息 | 搜索群组、列出群成员、读取和搜索消息、读取话题、查看已读状态 |
| 人员和文件 | 查询当前用户、搜索用户、获取文件 |

工具名称和参数以飞书服务器实际返回的为准。官方介绍：https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/mcp_integration/mcp_introduction

## 来源与许可

改编自 [cursor/plugins/third_party/feishu](https://github.com/cursor/plugins/tree/main/third_party/feishu)（commit `398a4386`），原作者 Cursor，MIT 许可，原始 LICENSE 保留在本目录。改动：清单改为 Agent Plugins 格式（Kiro Power），MCP 配置改为 `streamable-http` 类型，文档改为中文并补充 Kiro 安装方法。本项目非官方，与 Cursor 和飞书无关。
