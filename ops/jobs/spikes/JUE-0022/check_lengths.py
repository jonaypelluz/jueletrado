"""Check proposed <title> (<=60) and description (<=155) lengths in the report's keyword tables.
Rows look like: | `route` | title | description | H1 | ... ; prints any over the limit. Usage: check_lengths.py <report.md>"""
import re, sys

bad = 0
for line in open(sys.argv[1], encoding='utf-8'):
    m = re.match(r'^\| `(/[^`]*)` \| (.*?) \| (.*?) \|', line)
    if not m: continue
    route, t, d = m.groups()
    lt, ld = len(t), len(d)
    flag = ' <-- OVER' if lt > 60 or ld > 155 else ''
    if flag: bad += 1
    print(f'{route:45} title {lt:3}  desc {ld:3}{flag}')
print('over limit:', bad)
