#!/bin/zsh
# 按页面实际用字子集化 Fusion Pixel 12px（zh_hans，OFL）。改了文案/数据后重跑。
cd "$(dirname "$0")/.." || exit 1
SRC=${FONT_SRC:-$HOME/scratch/yang-page-proto/fonts-src/x/fusion-pixel-12px-proportional-zh_hans.ttf}
python3 - <<'PY' > /tmp/yang-chars.txt
import os
s = ''
for f in ['index.html', 'data/links.js', 'family/trips.js', 'js/app.js', 'js/sprites.js', 'js/scene.js', 'js/petit-scene.js', 'tokens.css', 'style.css', 'petit.css']:
    if os.path.exists(f):
        s += open(f, encoding='utf8').read()
s += ''.join(chr(c) for c in range(0x20, 0x7f)) + '·–—→…「」『』，。！？：；（）、～×✦'
print(''.join(sorted(set(s))), end='')
PY
mkdir -p fonts
pyftsubset "$SRC" --text-file=/tmp/yang-chars.txt --flavor=woff2 --layout-features='*' --output-file=fonts/yang-pixel-sub.woff2 2>/dev/null || echo "woff2 skipped"
pyftsubset "$SRC" --text-file=/tmp/yang-chars.txt --flavor=woff --layout-features='*' --output-file=fonts/yang-pixel-sub.woff
ls -la fonts
