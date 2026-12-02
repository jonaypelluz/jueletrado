"""Measure every exported page in out/: HTML bytes, inline RSC payload (self.__next_f.push), other inline scripts,
visible text, text/HTML ratio, gzip size, title/description/H1, referenced JS. Usage: measure_html.py <out_dir> [--md]"""
import gzip, os, re, sys
from html.parser import HTMLParser

OUT = sys.argv[1]
MD = '--md' in sys.argv


class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.skip = 0; self.text = []; self.title = ''; self.in_title = False; self.h1 = []; self.in_h1 = False
        self.meta = {}; self.scripts_src = []; self.css = []; self.cur_script = None; self.inline = []

    def handle_starttag(self, t, a):
        a = dict(a)
        if t == 'script':
            self.skip += 1
            if a.get('src'): self.scripts_src.append(a['src'])
            else: self.cur_script = ''
        elif t in ('style', 'noscript', 'template'): self.skip += 1
        elif t == 'title': self.in_title = True
        elif t == 'h1': self.in_h1 = True; self.h1.append('')
        elif t == 'meta' and (a.get('name') or a.get('property')): self.meta[(a.get('name') or a.get('property'))] = a.get('content', '')
        elif t == 'link' and a.get('rel') == 'stylesheet': self.css.append(a.get('href'))

    def handle_endtag(self, t):
        if t == 'script':
            self.skip -= 1
            if self.cur_script is not None: self.inline.append(self.cur_script); self.cur_script = None
        elif t in ('style', 'noscript', 'template'): self.skip -= 1
        elif t == 'title': self.in_title = False
        elif t == 'h1': self.in_h1 = False

    def handle_data(self, d):
        if self.cur_script is not None: self.cur_script += d
        if self.in_title: self.title += d
        if self.in_h1: self.h1[-1] += d
        if not self.skip and not self.in_title: self.text.append(d)


rows = []
for root, _, files in os.walk(OUT):
    for f in files:
        if f != 'index.html' and not (root == OUT and f == '404.html'): continue
        path = os.path.join(root, f)
        raw = open(path, 'rb').read(); html = raw.decode('utf-8')
        p = P(); p.feed(html)
        rsc = sum(len(s.encode()) for s in p.inline if 'self.__next_f' in s)
        other = sum(len(s.encode()) for s in p.inline if 'self.__next_f' not in s)
        text = ' '.join(' '.join(p.text).split())
        route = '/' + os.path.relpath(root, OUT).replace('.', '').strip('/') + ('' if f == 'index.html' else '404.html')
        route = route.replace('//', '/')
        js = 0
        for s in p.scripts_src:
            fp = os.path.join(OUT, s.lstrip('/'))
            if os.path.exists(fp): js += len(gzip.compress(open(fp, 'rb').read()))
        rows.append(dict(route=route, html=len(raw), gz=len(gzip.compress(raw)), rsc=rsc, other=other,
                         text=len(text.encode()), ratio=100 * len(text.encode()) / len(raw),
                         title=p.title, desc=p.meta.get('description', ''), h1=' | '.join(' '.join(h.split()) for h in p.h1),
                         njs=len(p.scripts_src), jsgz=js, words=len(text.split())))

rows.sort(key=lambda r: r['route'])
if MD:
    print('| ruta | HTML (B) | gzip (B) | RSC inline (B) | % RSC | otros scripts inline (B) | texto visible (B) | palabras | texto/HTML | JS ext. (n / gzip B) | H1 |')
    print('|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|')
    for r in rows:
        print(f"| `{r['route']}` | {r['html']} | {r['gz']} | {r['rsc']} | {100*r['rsc']/r['html']:.0f} % | {r['other']} | {r['text']} | {r['words']} | {r['ratio']:.1f} % | {r['njs']} / {r['jsgz']} | {r['h1']} |")
else:
    for r in rows: print(r)
