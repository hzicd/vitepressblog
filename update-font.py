"""字体子集化脚本 - 从源文件和渲染页面提取字符，重新生成 WOFF2"""
import subprocess
import os
import re
import sys
import urllib.request

print("==> 从源文件提取字符...")

# 1. 扫描源文件
all_text = ''
src_exts = ('.md', '.mjs', '.js', '.vue', '.json', '.ts', '.html')
for root, dirs, files in os.walk('.'):
    dirs[:] = [d for d in dirs if d not in ('node_modules', '.vitepress/cache')]
    for f in files:
        if f.endswith(src_exts) and f != 'package-lock.json' and not f.endswith('.map'):
            try:
                with open(os.path.join(root, f), 'r', encoding='utf-8', errors='replace') as fh:
                    all_text += fh.read()
            except:
                pass

# 2. 从 docs 扫描所有页面路径
paths = set(['/'])
for root, dirs, files in os.walk('docs'):
    for f in files:
        if f.endswith('.md') and f != 'index.md':
            rel = os.path.relpath(os.path.join(root, f), 'docs')
            paths.add('/' + rel.replace('.md', '').replace('\\', '/'))

# 3. 抓取渲染页面
print(f'==> 抓取 {len(paths)} 个渲染页面...')
for i, path in enumerate(paths):
    try:
        url = f'http://localhost:5173{path}'
        req = urllib.request.Request(url)
        resp = urllib.request.urlopen(req, timeout=5)
        html = resp.read().decode('utf-8')
        all_text += re.sub(r'<[^>]+>', '', html)
        all_text += re.sub(r'&[a-z]+;', '', html)
    except:
        pass
    if (i + 1) % 20 == 0:
        print(f'  {i+1}/{len(paths)}')

# 4. 提取唯一字符
chars = set()
for c in all_text:
    if '\uD800' <= c <= '\uDFFF':
        continue
    if ord(c) < 32 and c not in '\t\n\r':
        continue
    chars.add(c)

common_ascii = set('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789')
common_punc = set('\t\n\r !"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~')
chars.update(common_ascii)
chars.update(common_punc)

chars_file = 'docs/public/fonts/.chars_tmp.txt'
with open(chars_file, 'w', encoding='utf-8') as f:
    f.write(''.join(sorted(chars)))
print(f'  共 {len(chars)} 个唯一字符')

# 5. 子集化字体
fonts = [
    ('scripts/LXGWWenKai-Light.ttf', 'docs/public/fonts/lxgw-wenkai-light.woff2', 'Light'),
    ('scripts/LXGWWenKai-Medium.ttf', 'docs/public/fonts/lxgw-wenkai-medium.woff2', 'Medium'),
]
for ttf, woff2, label in fonts:
    print(f'==> 生成 {label} WOFF2...')
    subprocess.run([
        'pyftsubset', ttf,
        f'--text-file={chars_file}',
        f'--output-file={woff2}',
        '--flavor=woff2', '--layout-features=*',
        '--no-hinting', '--desubroutinize'
    ], check=True)
    size = os.path.getsize(woff2)
    print(f'  {label}: {size / 1024:.0f} KB')

os.remove(chars_file)
print('==> 完成!')
