# Hyper SSH 图片粘贴

在 Hyper 里运行远程 Codex，复制一张截图，然后用 Hyper 的 Paste（macOS 通常为 Cmd+V，其他系统可用 Edit → Paste）。插件读取本地 PNG，经 SSH stdin 写入远程私有临时目录，再把绝对路径通过 xterm 的 bracketed paste 送进原窗格。支持图片路径粘贴的 Codex 会将它显示为图片附件，按 Enter 后才发送。

## Mac 一键安装

先打开一次支持 `hyper.json` 和 profiles 的 Hyper。Mac 上需要 `git` 和 `python3`。在 Mac 本机终端运行下面的命令，把最后的 `devbox` 换成你平时 `ssh devbox` 用的主机别名。

```bash
curl -fsSLo /tmp/hyper-ssh-image-paste-install.sh https://raw.githubusercontent.com/dev2019zheng/hyper-ssh-image-paste/main/install.sh && bash /tmp/hyper-ssh-image-paste-install.sh devbox
```

脚本会备份 `hyper.json`，安装插件，并添加名为 `SSH Image Paste (devbox)` 的 profile。完全退出 Hyper（⌘Q）再打开，从 **Shell** 菜单用该 profile 打开新窗口。登录后运行 `codex`，用 **⌃⇧⌘4** 截图到剪贴板，再按 **⌘V**。

上传使用 SSH 密钥或 SSH agent。若上传失败，在本机运行 `ssh -o BatchMode=yes -o StrictHostKeyChecking=yes devbox true` 检查认证和主机密钥。

## 手动安装

1. 在运行 Hyper 的本机执行以下命令（macOS/Linux）。Windows 用户可在 Hyper 的应用数据目录下找到 `hyper.json`，将仓库克隆到同级的 `plugins/local/hyper-ssh-image-paste`，再复制示例配置。

   ```sh
   hyper_config="${XDG_CONFIG_HOME:-$HOME/.config}/Hyper"
   plugin_dir="$hyper_config/plugins/local/hyper-ssh-image-paste"
   mkdir -p "$hyper_config/plugins/local"
   git clone https://github.com/dev2019zheng/hyper-ssh-image-paste.git "$plugin_dir"
   cp "$plugin_dir/settings.example.json" "$plugin_dir/settings.json"
   ```

2. 编辑插件目录中的 `settings.json`。示例将 `Remote Codex` profile 绑定到本机 `~/.ssh/config` 里的 `devbox`。下面是 SSH 配置示例，请换成自己的服务器和账号。

   ```sshconfig
   Host devbox
       HostName server.example.com
       User alice
   ```

3. 在 Hyper 的 `hyper.json` 顶层 `localPlugins` 数组追加 `"hyper-ssh-image-paste"`。在 `config.profiles` 中创建专用 profile。下面是应追加到数组中的一项，`shell` 请改成客户端 OpenSSH 的实际路径。

```json
{
  "name": "Remote Codex",
  "config": {
    "shell": "/usr/bin/ssh",
    "shellArgs": ["-t", "devbox"]
  }
}
```

4. 先在本地连接一次确认 SSH 主机密钥，再确认 `ssh -o BatchMode=yes devbox true` 成功。重启 Hyper，打开专用 profile，运行远程 `codex`，聚焦对话输入框后粘贴截图。

## 行为与限制

- 上传使用 profile 映射中的 SSH 目标。让两个配置中的 Host 保持一致。在专用 profile 内二次 SSH，或让 Codex 运行在文件系统隔离的容器里时，需确保上传目标与 Codex 所见路径一致。
- 只在已映射的 profile、已聚焦的活动窗格和 bracketed paste 开启时接管图片。纯文本继续由 Hyper 粘贴。单张 PNG 上限 20 MiB。
- 需要客户端 OpenSSH 和远程 POSIX 工具。远程图片保留在 `/tmp/hyper-image.*/image.png`，使用完后可删除对应目录。上传期间切走窗格时，插件通过桌面通知显示路径。
- 如果 Codex 只显示纯文本路径，可以先手动粘贴一条服务器上的现有 PNG 绝对路径来检查该版本是否支持识别图片附件。

## 许可证

本项目使用 [MIT 许可证](LICENSE)。
