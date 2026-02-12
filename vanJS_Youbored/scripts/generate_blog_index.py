#!/usr/bin/env python3
"""
Scan pages/blogs for .md posts and write pages/blogs/index.json
Extracts the first markdown H1 as the title.
Run: python3 scripts/generate_blog_index.py
"""
import os, json, re

root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
blogs_dir = os.path.join(root, 'pages', 'blogs')
index_path = os.path.join(blogs_dir, 'index.json')

posts = []
for fname in sorted(os.listdir(blogs_dir)):
    if not fname.endswith('.md'): continue
    fpath = os.path.join(blogs_dir, fname)
    slug = fname[:-3]
    title = slug.replace('-', ' ').title()
    try:
        with open(fpath, 'r', encoding='utf-8') as f:
            for line in f:
                line = line.strip()
                if not line: continue
                m = re.match(r'^#\s+(.*)', line)
                if m:
                    title = m.group(1).strip()
                    break
    except Exception as e:
        print('Warning reading', fpath, e)
    posts.append({
        'slug': slug,
        'title': title,
        'file': fname
    })

with open(index_path, 'w', encoding='utf-8') as f:
    json.dump(posts, f, indent=2, ensure_ascii=False)

print('Wrote', index_path)
