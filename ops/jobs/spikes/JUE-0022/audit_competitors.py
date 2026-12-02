"""Fetch competitor pages and print an SEO summary per URL (title, description, H1/H2, cards, JSON-LD, sitemap, weight)."""
import json, re, sys, urllib.request, urllib.parse
from html.parser import HTMLParser

UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'


def fetch(url, limit=6_000_000):
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept-Language': 'es,en;q=0.8'})
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            return r.status, r.geturl(), r.read(limit).decode('utf-8', 'replace')
    except Exception as e:
        return getattr(e, 'code', 'ERR'), url, str(e)


class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.title = ''; self.in_title = False
        self.meta = {}; self.links = []; self.h = []; self.cur_h = None
        self.ld = []; self.in_ld = False; self.in_skip = 0; self.text = []

    def handle_starttag(self, tag, a):
        a = dict(a)
        if tag == 'title': self.in_title = True
        elif tag == 'meta':
            k = a.get('name') or a.get('property')
            if k: self.meta.setdefault(k.lower(), a.get('content', ''))
        elif tag == 'link': self.links.append(a)
        elif tag in ('h1', 'h2'): self.cur_h = [tag, '']
        elif tag == 'script':
            self.in_skip += 1
            if a.get('type') == 'application/ld+json': self.in_ld = True; self.ld.append('')
        elif tag in ('style', 'noscript', 'template', 'svg'): self.in_skip += 1

    def handle_endtag(self, tag):
        if tag == 'title': self.in_title = False
        elif tag in ('h1', 'h2') and self.cur_h:
            self.h.append((self.cur_h[0], ' '.join(self.cur_h[1].split()))); self.cur_h = None
        elif tag == 'script':
            self.in_skip = max(0, self.in_skip - 1); self.in_ld = False
        elif tag in ('style', 'noscript', 'template', 'svg'): self.in_skip = max(0, self.in_skip - 1)

    def handle_data(self, d):
        if self.in_title: self.title += d
        if self.in_ld: self.ld[-1] += d
        if self.cur_h is not None: self.cur_h[1] += d
        if not self.in_skip and not self.in_title: self.text.append(d)


def ld_types(blobs):
    out = []
    def walk(o):
        if isinstance(o, dict):
            t = o.get('@type')
            if t: out.extend(t if isinstance(t, list) else [t])
            for v in o.values(): walk(v)
        elif isinstance(o, list):
            for v in o: walk(v)
    for b in blobs:
        try: walk(json.loads(b))
        except Exception: out.append('(invalid)')
    return sorted(set(out))


def audit(url):
    st, final, html = fetch(url)
    print(f'## {url}\n- status {st}, final {final}')
    if not isinstance(st, int) or st >= 400:
        print(f'- error: {html[:200]}\n'); return
    p = P(); p.feed(html)
    text = ' '.join(' '.join(p.text).split())
    m = p.meta
    canon = [l.get('href') for l in p.links if (l.get('rel') or '') == 'canonical']
    hl = [(l.get('hreflang'), l.get('href')) for l in p.links if l.get('hreflang')]
    print(f'- html {len(html.encode())} B, visible text {len(text.encode())} B, ratio {100*len(text.encode())/max(1,len(html.encode())):.1f} %')
    print(f'- title ({len(p.title.strip())}): {p.title.strip()}')
    print(f'- description ({len(m.get("description",""))}): {m.get("description","")}')
    print(f'- canonical: {canon}  hreflang: {hl[:6]}')
    print(f'- og: { {k: v[:90] for k, v in m.items() if k.startswith("og:")} }')
    print(f'- twitter: { {k: v[:60] for k, v in m.items() if k.startswith("twitter:")} }')
    print(f'- robots meta: {m.get("robots","")}')
    print(f'- JSON-LD types: {ld_types(p.ld)}')
    print(f'- headings: {p.h[:10]}')
    print(f'- text sample: {text[:300]}')
    base = '{0.scheme}://{0.netloc}'.format(urllib.parse.urlparse(final))
    rst, _, robots = fetch(base + '/robots.txt', 200_000)
    sm = re.findall(r'(?im)^sitemap:\s*(\S+)', robots) if rst == 200 else []
    print(f'- robots.txt {rst}, sitemaps: {sm[:3]}\n')


if __name__ == '__main__':
    for u in sys.argv[1:]:
        audit(u)
