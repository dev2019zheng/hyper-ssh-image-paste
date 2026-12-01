#!/bin/bash
set -euo pipefail

host=${1:-}
if [[ ! "$host" =~ ^[a-zA-Z0-9][a-zA-Z0-9_.-]*$ ]]; then
  echo '用法：bash install.sh SSH_HOST（例如 ssh devbox 中的 devbox）' >&2
  exit 1
fi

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
fi

python3 - "$config_dir/hyper.json" "$plugin_dir" "$host" <<'PY'
import json
import os
import shutil
import sys
import tempfile
from datetime import datetime
from pathlib import Path

config_path, plugin_dir = map(Path, sys.argv[1:3])
host = sys.argv[3]
plugin = 'hyper-ssh-image-paste'
profile_name = f'SSH Image Paste ({host})'
settings_path = plugin_dir / 'settings.json'

if not (plugin_dir / 'index.js').is_file():
    raise SystemExit(f'插件目录缺少 index.js：{plugin_dir}')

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
settings = read_json(settings_path) if settings_path.exists() else {}
local_plugins = config.setdefault('localPlugins', [])
profiles = config.setdefault('config', {}).setdefault('profiles', [])
settings_profiles = settings.setdefault('profiles', {})

profile = {'name': profile_name, 'config': {
    'shell': '/usr/bin/ssh', 'shellArgs': ['-t', host]
}}
existing = next((item for item in profiles if item['name'] == profile_name), None)
if existing is None:
    profiles.append(profile)
elif any(existing.get('config', {}).get(key) != value
         for key, value in profile['config'].items()):
    raise SystemExit(f'已有同名但 SSH 设置不同的 profile：{profile_name}')

if plugin not in local_plugins:
    local_plugins.append(plugin)
settings_profiles[profile_name] = host

backup = config_path.with_name(f'{config_path.name}.{datetime.now():%Y%m%d%H%M%S%f}.bak')
shutil.copy2(config_path, backup)
write_json(settings_path, settings)
write_json(config_path, config)
print(f'安装完成。完全退出并重开 Hyper，从 Shell 菜单打开 {profile_name}。')
print(f'配置备份：{backup}')
PY
