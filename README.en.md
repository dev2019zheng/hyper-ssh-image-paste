# Hyper SSH Image Paste

[简体中文](README.md)

Paste a Mac clipboard image into a remote agent session from Hyper 3.4.1. Press **⌘V** to upload a PNG through the current pane’s SSH connection and paste its remote path into the prompt. You decide when to send the message.

[Install](#install-on-mac) · [Compatibility](#agent-compatibility) · [SSH routing](#ssh-routing) · [Hyper Store](#hyper-store)

## Install on Mac

Run this command locally after opening Hyper 3.4.1 at least once. The installer requires Git.

```bash
curl -fsSLo /tmp/hyper-ssh-image-paste-install.sh https://raw.githubusercontent.com/dev2019zheng/hyper-ssh-image-paste/main/install.sh && bash /tmp/hyper-ssh-image-paste-install.sh
```

The installer reads the Hyper app version, backs up the active `.hyper.js`, and registers the plugin under `.hyper_plugins/local`, and adds a Hyper-specific PATH setting to `.zshrc`. Set `HYPER_APP` if your application lives outside `/Applications/Hyper.app`.

1. Quit Hyper with **⌘Q**, reopen it, and SSH into your host from a regular window.
2. Launch your agent CLI. Use **⌃⇧⌘4** to copy a screenshot to the clipboard, then press **⌘V** in the prompt.

## Install from npm

Once the npm package is published, use these commands. The second command configures the Hyper-specific SSH wrapper for zsh login shells. Fully restart Hyper and reconnect over SSH. Existing GitHub installs can continue using the installer above to avoid registering the plugin twice.

```sh
hyper install hyper-ssh-image-paste
npx --package hyper-ssh-image-paste hyper-ssh-image-paste-setup --setup-zsh
```

## Agent compatibility

The plugin sends the full remote image path using bracketed paste. The entries below are based on upstream source or documentation. End-to-end testing from Hyper 3.4.1 to each CLI is pending.

| CLI | Image input |
| --- | --- |
| Codex | The TUI source handles a readable image path pasted on its own as an attachment. Paste the image before writing your prompt. [Source](https://github.com/openai/codex/blob/main/codex-rs/tui/src/bottom_pane/chat_composer/paste_input.rs) |
| Claude Code | The official workflow supports image paths in prompts. If the composer shows a path, ask Claude to analyze the image at that path. [Documentation](https://code.claude.com/docs/en/common-workflows#work-with-images) |
| Grok Build TUI | Upstream supports native clipboard image input. Automatic attachment from the plugin's pasted path is unverified. [TUI keyboard shortcuts](https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/03-keyboard-shortcuts.md) |
| Antigravity CLI (agy) | v1.4.9 added native image paste and image-file drag and drop. Automatic attachment from the plugin's pasted path is unverified. [Changelog](https://antigravity.google/docs/changelog?tab=cli) |

## SSH routing

Interactive SSH sessions started in Hyper use a per-connection OpenSSH control socket. Each pane reuses its own authenticated connection for uploads. For jump hosts, connect from the Mac with `ssh -J jump target` or configure `ProxyJump`. If you run SSH again inside a remote shell, the plugin still uploads to the host on the outer connection.

The plugin handles images in prompts with bracketed paste enabled. Text, local panes, and connections with explicitly configured control sockets use Hyper’s normal paste behavior. To troubleshoot, run `command -v ssh` in a local Hyper pane and check that the path ends in `hyper-ssh-image-paste/bin/ssh`.

The remote host needs `sh`, `mktemp`, and `cat`. PNGs up to 20 MiB are stored in private `/tmp/hyper-image.*/` directories. The agent must be able to read that path.

## Hyper Store

Install from GitHub using the command above. Store listing requires publishing to npm and submitting a directory pull request for review. [Official submission guide](https://hyper.is/store/submit)

1. Run `npm pack --dry-run`. On a clean macOS Hyper 3.4.1 setup, verify that the packaged plugin loads, the SSH wrapper takes precedence in a zsh login shell, and images paste over SSH. The Store installation path needs zsh setup instructions. The installer above currently handles that setup.
2. Run `npm publish --access public` with an npm account that can publish the package. Verify `hyper install hyper-ssh-image-paste` and the required zsh setup.
3. Fork `vercel/hyper-site` and add the npm package `name`, `type: "plugin"`, a `description`, and a millisecond timestamp string as `dateAdded` to `plugins.json`. Add a real preview under `public/store` at the recommended 600×400 or 1200×800 resolution, then open a pull request. [Store directory](https://github.com/vercel/hyper-site/blob/main/plugins.json)

## License

[MIT](LICENSE)
