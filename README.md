# Hyper SSH 图片粘贴

在 macOS Hyper 3.4.1 的远程 Codex 或 Claude Code 输入框按 **⌘V**，插件会通过当前窗格的 SSH 连接静默上传剪贴板图片，将远端绝对路径填入输入框。是否显示为图片附件由对话客户端决定，发送仍由你操作。

## Mac 一键安装

在 Mac 本机终端运行下面一条命令。需要已运行过一次的 Hyper 3.4.1 和 `git`。

```bash
curl -fsSLo /tmp/hyper-ssh-image-paste-install.sh https://raw.githubusercontent.com/dev2019zheng/hyper-ssh-image-paste/main/install.sh && bash /tmp/hyper-ssh-image-paste-install.sh
```

安装器将插件注册到 `.hyper_plugins/local`，并在 `.zshrc` 中加入仅在该插件启用的 Hyper 窗格生效的 PATH 设置。首次修改已有配置时会保留备份。默认应用路径为 `/Applications/Hyper.app`，可通过 `HYPER_APP` 指定应用位置。

1. 用 **⌘Q** 退出 Hyper，再打开普通窗口并照常 SSH 登录。
2. 启动 `codex` 或 `claude`。用 **⌃⇧⌘4** 截图到剪贴板，然后在对话框按 **⌘V**。

## SSH 路由

Hyper 窗格里的交互式 `ssh` 会为每条连接创建独立的 OpenSSH 控制套接字。上传复用当前窗格的已认证连接，各窗格可连接不同主机。普通文本、本地窗格和显式指定控制套接字的连接沿用 Hyper 原生粘贴。插件只在启用括号粘贴的输入框处理图片。

目标经过跳板时，从 Mac 使用 `ssh -J 跳板 目标` 或 `ProxyJump`。在远端 shell 内再次运行 SSH 时，插件仍只能使用 Mac 建立的外层连接。

上传上限为 20 MiB。远端需提供 `sh`、`mktemp` 和 `cat`，图片保存在私有的 `/tmp/hyper-image.*/` 目录。若图片没填入输入框，可在 Hyper 本地窗格用 `command -v ssh` 确认路径以 `hyper-ssh-image-paste/bin/ssh` 结尾。

## 许可证

[MIT](LICENSE)
