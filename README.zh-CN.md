# Hyper SSH 图片粘贴

[English](README.md)

在 macOS Hyper 3.4.1 的远程 Codex 或 Claude Code 输入框按 **⌘V**，插件会通过当前窗格的 SSH 连接静默上传剪贴板图片，将远端绝对路径填入输入框。是否显示为图片附件由对话客户端决定，发送仍由你操作。

![Hyper 通过当前 SSH 连接上传剪贴板 PNG，再将远端路径粘贴到对话输入框](docs/ssh-image-flow.png)

[安装](#在-mac-上通过-npm-安装) · [兼容性](#agent-兼容性) · [SSH 路由](#ssh-路由) · [Hyper Store](#hyper-store)

## 在 Mac 上通过 npm 安装

需要 macOS、Hyper 3.4.1、zsh，以及提供 `npx` 的 Node.js/npm。在 Mac 本机终端执行：

```sh
hyper install hyper-ssh-image-paste
npx --package hyper-ssh-image-paste hyper-ssh-image-paste-setup --setup-zsh
```

第二条命令配置仅在 Hyper 中生效的 zsh PATH。用 **⌘Q** 完全退出 Hyper，再打开并重新连接 SSH。启动 Agent CLI，按 **⌃⇧⌘4** 截图到剪贴板，再在对话框按 **⌘V**。

### 从旧版本地安装迁移

安装前，在 Hyper 的 `.hyper.js` 中从 `localPlugins` 移除 `hyper-ssh-image-paste`。如果文件末尾有以 `// Managed by hyper-ssh-image-paste` 开头的注册代码，也删除该代码块。然后执行上面的 npm 安装命令。

## Agent 兼容性

插件上传 PNG 后，用 bracketed paste 将完整路径送入当前输入框。下面的兼容性来自上游源码或文档。Hyper 3.4.1 到各 CLI 的端到端流程仍待实测。

| CLI | 图片输入方式 |
| --- | --- |
| Codex | TUI 源码会将一次粘贴的可读图片路径转成附件。请先粘贴图片，再写问题。[源码](https://github.com/openai/codex/blob/main/codex-rs/tui/src/bottom_pane/chat_composer/paste_input.rs) |
| Claude Code | 官方支持在提示中引用图片路径。若输入框显示路径，可以补上「请分析这张图片」。[官方文档](https://code.claude.com/docs/en/common-workflows#work-with-images) |
| Grok Build TUI | 上游支持原生剪贴板图片。插件粘贴的路径能否自动变成附件仍待验证。[TUI 快捷键](https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/03-keyboard-shortcuts.md) |
| Antigravity CLI（agy） | v1.4.9 引入原生图片粘贴和拖入图片文件。插件粘贴的路径能否自动变成附件仍待验证。[官方更新日志](https://antigravity.google/docs/changelog?tab=cli) |

## SSH 路由

Hyper 窗格里的交互式 `ssh` 会为每条连接创建独立的 OpenSSH 控制套接字。上传复用当前窗格的已认证连接，各窗格可连接不同主机。普通文本、本地窗格和显式指定控制套接字的连接沿用 Hyper 原生粘贴。插件只在启用括号粘贴的输入框处理图片。

目标经过跳板时，从 Mac 使用 `ssh -J 跳板 目标` 或 `ProxyJump`。在远端 shell 内再次运行 SSH 时，插件仍只能使用 Mac 建立的外层连接。

上传上限为 20 MiB。远端需提供 `sh`、`mktemp` 和 `cat`，图片保存在私有的 `/tmp/hyper-image.*/` 目录。若图片没填入输入框，可在 Hyper 本地窗格用 `command -v ssh` 确认路径以 `hyper-ssh-image-paste/bin/ssh` 结尾。

## Hyper Store

插件通过 npm 分发。Hyper Store 收录需要先发布 npm 包，再由 Hyper 网站维护者审核目录 PR。[官方提交指南](https://hyper.is/store/submit)

1. 用 `npm pack --dry-run` 检查发布内容。用打包产物在干净的 macOS Hyper 3.4.1 配置上验证插件加载、zsh 登录后包装脚本的 PATH 优先级，以及 SSH 图片粘贴。市场安装路径也需要提供 zsh 初始化步骤，使用上方的 npm 配置命令完成。
2. 用有发布权限的 npm 账号运行 `npm publish --access public`，然后在 Hyper 中验证 `hyper install hyper-ssh-image-paste` 及所需的 zsh 设置。
3. Fork `vercel/hyper-site`，在 `plugins.json` 添加 `name`（同 npm 包名）、`type: "plugin"`、`description` 和毫秒时间戳字符串 `dateAdded`。将实际演示的预览图放进 `public/store`，官方建议 600×400 或 1200×800。提交 PR 等待审核。[目录文件](https://github.com/vercel/hyper-site/blob/main/plugins.json)

## 许可证

[MIT](LICENSE)
