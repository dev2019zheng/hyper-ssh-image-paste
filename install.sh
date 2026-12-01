#!/bin/bash
set -euo pipefail

app="${HYPER_APP:-/Applications/Hyper.app}"
version=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$app/Contents/Info.plist")
case "$version" in
  3.4.1)
    if [[ -n "${XDG_CONFIG_HOME:-}" ]]; then
      config_dir="$XDG_CONFIG_HOME/hyper"
    else
      config_dir="$HOME"
    fi
    ;;
  *)
    echo "当前安装器支持 Hyper 3.4.1，检测到 $version。" >&2
    exit 1
    ;;
esac

config="$config_dir/.hyper.js"
if [[ ! -f "$config" ]]; then
  echo "找不到 $config。请先运行 Hyper 3.4.1。" >&2
  exit 1
fi

command -v git >/dev/null
plugin_dir="$config_dir/.hyper_plugins/local/hyper-ssh-image-paste"
if [[ ! -e "$plugin_dir" ]]; then
  mkdir -p "$(dirname "$plugin_dir")"
  git clone https://github.com/dev2019zheng/hyper-ssh-image-paste.git "$plugin_dir"
else
  git -C "$plugin_dir" rev-parse --show-toplevel | /usr/bin/grep -Fx "$plugin_dir" >/dev/null
  git -C "$plugin_dir" pull --ff-only https://github.com/dev2019zheng/hyper-ssh-image-paste.git main
fi

marker='// Managed by hyper-ssh-image-paste'
if ! /usr/bin/grep -Fxq "$marker" "$config"; then
  backup="$config.$(date +%Y%m%d-%H%M%S).bak"
  cp -p "$config" "$backup"
  cat >> "$config" <<'JS'

// Managed by hyper-ssh-image-paste
;(function () {
  const name = 'hyper-ssh-image-paste';
  const plugins = module.exports.localPlugins || [];
  if (!plugins.includes(name)) module.exports.localPlugins = [...plugins, name];
})();
JS
  echo "配置备份：$backup"
fi
echo '安装完成。完全退出并重开 Hyper。'
