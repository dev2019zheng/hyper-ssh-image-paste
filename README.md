# Hyper SSH 图片粘贴

[English](README.en.md)

在 macOS Hyper 3.4.1 的远程 Codex 或 Claude Code 输入框按 **⌘V**，插件会通过当前窗格的 SSH 连接静默上传剪贴板图片，将远端绝对路径填入输入框。是否显示为图片附件由对话客户端决定，发送仍由你操作。

[安装](#mac-一键安装) · [兼容性](#agent-兼容性) · [SSH 路由](#ssh-路由) · [Hyper Store](#hyper-store)

## Mac 一键安装

在 Mac 本机终端运行下面一条命令。需要已运行过一次的 Hyper 3.4.1 和 `git`。

```bash
curl -fsSLo /tmp/hyper-ssh-image-paste-install.sh https://raw.githubusercontent.com/dev2019zheng/hyper-ssh-image-paste/main/install.sh && bash /tmp/hyper-ssh-image-paste-install.sh
```

安装器将插件注册到 `.hyper_plugins/local`，并在 `.zshrc` 中加入仅在该插件启用的 Hyper 窗格生效的 PATH 设置。首次修改已有配置时会保留备份。默认应用路径为 `/Applications/Hyper.app`，可通过 `HYPER_APP` 指定应用位置。

1. 用 **⌘Q** 退出 Hyper，再打开普通窗口并照常 SSH 登录。
2. 启动 `codex` 或 `claude`。用 **⌃⇧⌘4** 截图到剪贴板，然后在对话框按 **⌘V**。

## npm 安装

npm 包发布后，可通过下列命令安装。第二条命令为 zsh 登录 shell 配置仅在 Hyper 中生效的 SSH 包装脚本入口。运行后完全重启 Hyper 并重新连接 SSH。已经通过 GitHub 安装过的用户只需使用现有安装方式，避免重复注册插件。

```sh
hyper install hyper-ssh-image-paste
npx --package hyper-ssh-image-paste hyper-ssh-image-paste-setup --setup-zsh
```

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

目前通过上方 GitHub 安装命令分发。Hyper Store 收录需要先发布 npm 包，再由 Hyper 网站维护者审核目录 PR。[官方提交指南](https://hyper.is/store/submit)

1. 用 `npm pack --dry-run` 检查发布内容。用打包产物在干净的 macOS Hyper 3.4.1 配置上验证插件加载、zsh 登录后包装脚本的 PATH 优先级，以及 SSH 图片粘贴。市场安装路径也需要提供 zsh 初始化步骤，目前由上方安装脚本完成。
2. 用有发布权限的 npm 账号运行 `npm publish --access public`，然后在 Hyper 中验证 `hyper install hyper-ssh-image-paste` 及所需的 zsh 设置。
3. Fork `vercel/hyper-site`，在 `plugins.json` 添加 `name`（同 npm 包名）、`type: "plugin"`、`description` 和毫秒时间戳字符串 `dateAdded`。将实际演示的预览图放进 `public/store`，官方建议 600×400 或 1200×800。提交 PR 等待审核。[目录文件](https://github.com/vercel/hyper-site/blob/main/plugins.json)

## 许可证

[MIT](LICENSE)
