"""Median Lighthouse metrics per page from reports/<page>_<run>.json. Usage: summarize.py <reports_dir>"""
import glob, json, os, statistics, sys
from collections import defaultdict

runs = defaultdict(list)
for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.json'))):
    name = os.path.basename(f).rsplit('_', 1)[0]
    r = json.load(open(f))
    a = r['audits']
    js = sum(i.get('transferSize', 0) for i in a['network-requests']['details']['items'] if i.get('resourceType') == 'Script')
    unused = a.get('unused-javascript', {}).get('details', {}).get('overallSavingsBytes', 0)
    runs[name].append(dict(
        perf=r['categories']['performance']['score'] * 100,
        seo=(r['categories'].get('seo') or {}).get('score', 0) * 100,
        fcp=a['first-contentful-paint']['numericValue'], lcp=a['largest-contentful-paint']['numericValue'],
        tbt=a['total-blocking-time']['numericValue'], cls=a['cumulative-layout-shift']['numericValue'],
        si=a['speed-index']['numericValue'], js=js, unused=unused,
        total=a['total-byte-weight']['numericValue'],
        lcp_el=(a.get('largest-contentful-paint-element', {}).get('details', {}).get('items') or [{}])[0],
        seo_fail=[k for k, v in a.items() if v.get('score') == 0 and k in (
            'document-title', 'meta-description', 'canonical', 'hreflang', 'is-crawlable', 'link-text', 'image-alt', 'robots-txt', 'crawlable-anchors')],
    ))

print('| página | Perf (mediana; min–max) | SEO | FCP (s) | LCP (s) | TBT (ms) | CLS | SI (s) | JS transfer (KB) | peso total (KB) |')
print('|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|')
for name, rs in runs.items():
    m = lambda k: statistics.median(x[k] for x in rs)
    print(f"| `{name.replace('_', '/')}` | {m('perf'):.0f} ({min(x['perf'] for x in rs):.0f}–{max(x['perf'] for x in rs):.0f}) | {m('seo'):.0f} | {m('fcp')/1000:.1f} | {m('lcp')/1000:.1f} | {m('tbt'):.0f} | {m('cls'):.3f} | {m('si')/1000:.1f} | {m('js')/1024:.0f} | {m('total')/1024:.0f} |")
print()
for name, rs in runs.items():
    print(name, 'runs', len(rs), 'seo_fail', rs[0]['seo_fail'])
    print('  LCP element:', json.dumps(rs[0]['lcp_el'])[:600])
