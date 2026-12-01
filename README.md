# Hyper SSH 图片粘贴

在 macOS Hyper 3.4.1 的远程 Codex 或 Claude Code 输入框按 **⌘V**。剪贴板有图片时，插件会请你填写最终 SSH 主机。确认后，插件通过本机 OpenSSH 上传 PNG，再把远端绝对路径粘贴到原窗格。是否显示为图片附件由对话客户端决定。

## Mac 一键安装

在 Mac 本机终端运行下面一条命令。需要已运行过一次的 Hyper 3.4.1 和 `git`。

```bash
curl -fsSLo /tmp/hyper-ssh-image-paste-install.sh https://raw.githubusercontent.com/dev2019zheng/hyper-ssh-image-paste/main/install.sh && bash /tmp/hyper-ssh-image-paste-install.sh
```

安装器读取 Hyper.app 的版本，备份实际使用的 `.hyper.js`，并将插件注册到 `.hyper_plugins/local`。默认应用路径为 `/Applications/Hyper.app`，可通过 `HYPER_APP` 指定应用位置。安装器只覆盖 Hyper 3.4.1 的配置布局。

1. 用 **⌘Q** 退出 Hyper，再打开普通窗口并照常 SSH 登录。
2. 启动 `codex` 或 `claude`。用 **⌃⇧⌘4** 截图到剪贴板，然后在对话框按 **⌘V**。
3. 填写最终主机的 SSH 别名或 `user@host`，点 **上传并粘贴**。

## SSH 路由

上传通过一次单独的 OpenSSH 命令，使用主机密钥校验和非交互认证，并沿用本机 SSH 配置。日常 SSH、连接复用和 `ssh -O` 由原来的客户端处理。安装器只写 Hyper 配置和插件目录。

如果从 Mac 登录 A，又从 A 登录 B，请填写 B 在 Mac 上可访问的 SSH 别名。B 需要跳板时，在 Mac 的 `~/.ssh/config` 中为 B 设置 `ProxyJump A`。确认目标之前，插件只在本机读取剪贴板。

上传上限为 20 MiB。远端需提供 `sh`、`mktemp` 和 `cat`，图片保存在私有的 `/tmp/hyper-image.*/` 目录。纯文本由 Hyper 正常粘贴。图片路径通过 bracketed paste 交给客户端。

## 许可证

[MIT](LICENSE)
