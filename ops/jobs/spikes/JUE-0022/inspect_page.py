"""Print a page's <head>, its visible text and the decoded RSC payload chunks. Usage: inspect_page.py <index.html>"""
import json, re, sys

html = open(sys.argv[1], encoding='utf-8').read()
head = re.search(r'<head>(.*?)</head>', html, re.S).group(1)
print('=== HEAD (scripts stripped) ===')
print(re.sub(r'<script[^>]*>.*?</script>', '<script…>', head, flags=re.S)[:3000])
body = re.search(r'<body[^>]*>(.*)</body>', html, re.S).group(1)
vis = re.sub(r'<script[^>]*>.*?</script>', '', body, flags=re.S)
vis = re.sub(r'<[^>]+>', ' ', vis)
print('=== VISIBLE TEXT ===')
print(' '.join(vis.split())[:2500])
print('=== RSC CHUNKS ===')
for m in re.finditer(r'self\.__next_f\.push\((\[.*?\])\)</script>', html, re.S):
    try:
        arr = json.loads(m.group(1))
    except Exception:
        print('(unparsed)', m.group(1)[:200]); continue
    if len(arr) > 1:
        s = arr[1]
        print(f'--- {len(s.encode())} B ---')
        print(s[:1500])
