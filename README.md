# Hyper SSH 图片粘贴

在 macOS 的 Hyper 普通窗口里照常使用 `ssh`。连接远程主机后，在 Codex 或 Claude Code 的输入框按 **⌘V**，插件会通过当前窗格的 SSH 连接上传剪贴板里的 PNG，再粘贴远端文件路径。支持图片路径粘贴的客户端会识别图片附件。粘贴后由你决定何时发送。

## Mac 一键安装或升级

在 Mac 本机终端运行下面一条命令。需要 `git`、`python3`，以及已启动过一次并生成 `hyper.json` 的 Hyper。

```bash
curl -fsSLo /tmp/hyper-ssh-image-paste-install.sh https://raw.githubusercontent.com/dev2019zheng/hyper-ssh-image-paste/main/install.sh && bash /tmp/hyper-ssh-image-paste-install.sh
```

1. 用 **⌘Q** 退出 Hyper，再重新打开普通窗口。旧版用户可直接使用平时的普通 shell 窗口。
2. 照常运行 `ssh`，可以是 `ssh user@server`、`ssh -p 2222 user@server`，或使用 `~/.ssh/config` 里的别名。
3. 远端打开 `codex` 或 `claude`。按 **⌃⇧⌘4** 截图到剪贴板，在对话输入框按 **⌘V**。

安装器会在 zsh 启动配置中添加一段仅在插件启用的 Hyper 窗格里生效的 PATH 设置。

## 工作方式与排查

- Hyper 在本地终端环境的 PATH 中加入插件自带的 SSH 包装脚本。新启动的交互式 SSH 会创建每连接独有的 OpenSSH 控制套接字。插件根据发起粘贴的窗格及其前台进程选择套接字，复用已认证的连接上传。可以同时在不同窗格连接不同主机。
- 如果插件找不到连接，在 **Mac 本地的 Hyper 普通窗口**运行 `command -v ssh`，结果应以 `hyper-ssh-image-paste/bin/ssh` 结尾。如果 shell 启动脚本重置 PATH 或覆盖了 `ssh`，需让插件路径优先。直接调用 `/usr/bin/ssh`、使用显式禁用复用的连接，以及打开插件前建立的连接，会绕过这套机制。
- 支持从 Mac 直接连接目标，或用 `ssh -J` 通过跳板连接目标。在已登录的远程 shell 里再运行一次 SSH 时，上传仍使用 Mac 建立的那个连接。
- 远端需允许 SSH 执行命令，并提供 `sh`、`mktemp` 和 `cat`。上传使用 20 MiB 以内的 PNG，文件保存在远端的私有 `/tmp/hyper-image.*/` 目录，使用完可删除。
- 应用需启用 bracketed paste。客户端是否自动转成图片附件取决于版本。若仅出现路径，可把该路径作为图片引用交给能读取同一文件系统的客户端。

## 许可证

[MIT](LICENSE)
