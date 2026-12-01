#!/bin/bash
set -euo pipefail

config_dir="${XDG_CONFIG_HOME:-$HOME/.config}/Hyper"
if [[ ! -f "$config_dir/hyper.json" ]]; then
  echo "找不到 $config_dir/hyper.json。请先启动一次支持 profiles 和 hyper.json 的 Hyper，再重试。" >&2
  exit 1
fi

command -v git >/dev/null
python3 --version >/dev/null
plugin_dir="$config_dir/plugins/local/hyper-ssh-image-paste"
if [[ ! -e "$plugin_dir" ]]; then
  mkdir -p "$(dirname "$plugin_dir")"
  git clone https://github.com/dev2019zheng/hyper-ssh-image-paste.git "$plugin_dir"
elif [[ -d "$plugin_dir/.git" ]]; then
  git -C "$plugin_dir" pull --ff-only https://github.com/dev2019zheng/hyper-ssh-image-paste.git main
fi

if [[ ! -x "$plugin_dir/bin/ssh" ]]; then
  echo "插件目录缺少 SSH 包装脚本：$plugin_dir/bin/ssh" >&2
  exit 1
fi

python3 - "$config_dir/hyper.json" <<'PY'
import json
import os
import shutil
import sys
import tempfile
from datetime import datetime
from pathlib import Path

config_path = Path(sys.argv[1])
plugin = 'hyper-ssh-image-paste'

def read_json(path):
    return json.loads(path.read_text(encoding='utf-8'))

def write_json(path, value):
    with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', dir=path.parent,
                                     delete=False) as output:
        temporary_path = Path(output.name)
        try:
            json.dump(value, output, ensure_ascii=False, indent=2)
            output.write('\n')
            output.close()
            if path.exists():
                shutil.copymode(path, temporary_path)
            os.replace(temporary_path, path)
        finally:
            temporary_path.unlink(missing_ok=True)

config = read_json(config_path)
local_plugins = config.setdefault('localPlugins', [])
if plugin not in local_plugins:
    local_plugins.append(plugin)
    backup = config_path.with_name(f'{config_path.name}.{datetime.now():%Y%m%d%H%M%S%f}.bak')
    shutil.copy2(config_path, backup)
    write_json(config_path, config)
    print(f'配置备份：{backup}')

zshrc = Path(os.environ.get('ZDOTDIR') or Path.home()) / '.zshrc'
marker = '# Hyper SSH Image Paste'
if not zshrc.exists() or marker not in zshrc.read_text(encoding='utf-8'):
    with zshrc.open('a', encoding='utf-8') as output:
        output.write(chr(10).join(('', marker,
                     'if [[ -n "$HYPER_SSH_IMAGE_PASTE_BIN" ]]; then',
                     '  export PATH="$HYPER_SSH_IMAGE_PASTE_BIN:$PATH"',
                     'fi', '')))
    print(f'已添加 Hyper 专用 PATH 配置至 {zshrc}')
print('安装完成。完全退出并重开 Hyper，在普通窗口中照常使用 ssh。')
PY
