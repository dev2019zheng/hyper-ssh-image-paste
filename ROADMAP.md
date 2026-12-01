# Roadmap

## 当前版本 0.4.0

- 已完成：当前 SSH 窗格静默上传 PNG 并回填远端路径，本地与纯文本粘贴交给 Hyper 原生处理。
- 已完成：安装器在 zsh 登录 shell 中恢复 Hyper 专用 `ssh` 包装脚本的 PATH 优先级。
- 最近验证：macOS Hyper 3.4.1 实例加载插件，本地图片事件放行，真实 OpenSSH 回环上传后由 xterm 将路径发给原窗格。验证了焦点变化、重复粘贴及套接字失效时的行为。
- 当前支持从 Mac 直接建立的 SSH 连接，包括通过 `ProxyJump` 的连接。远端 shell 内再次执行 SSH 时，外层连接仍指向首台主机。

- 双语文档更新通过 JavaScript 和 Bash 语法检查。各 Agent 的图片输入方式已核对上游文档或源码，尚待逐个端到端验证。

- Hyper Store 文档更新已通过 JavaScript、Bash 语法检查和 npm 打包预检。macOS 粘贴与上传回填沿用上面的 0.4.0 实测记录，本次未重跑。

- 0.4.1 已通过 npm tarball 安装、bin 入口、zsh 配置幂等性及语法检查。本次环境无法重跑 macOS Hyper 的粘贴、上传和路径回填。

- 0.4.1 已发布至 npm，并验证公开 registry 匿名安装、zsh 设置入口和 SSH 包装脚本执行权限。
