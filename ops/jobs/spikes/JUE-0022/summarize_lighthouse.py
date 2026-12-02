"""Median Lighthouse metrics per page from reports/<page>_<run>.json. Usage: summarize.py <reports_dir>"""
import glob, json, os, statistics, sys
from collections import defaultdict


def lcp_nodes(a):
    """LCP element(s) from lcp-breakdown-insight (LH 13): node items inside its list details."""
    d = a.get('lcp-breakdown-insight', {}).get('details') or {}
    items = d.get('items', []) if d.get('type') == 'list' else [d]
    return [{'selector': i.get('selector'), 'snippet': i.get('snippet')} for i in items if i.get('type') == 'node']


runs = defaultdict(list)
for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.json'))):
    name = os.path.basename(f).rsplit('_', 1)[0]
    r = json.load(open(f))
    a = r['audits']
    reqs = a['network-requests']['details']['items']
    js = sum(i.get('transferSize', 0) for i in reqs if i.get('resourceType') == 'Script')
    imgs = [i for i in reqs if i.get('resourceType') == 'Image']
    runs[name].append(dict(
        perf=r['categories']['performance']['score'] * 100,
        seo=(r['categories'].get('seo') or {}).get('score', 0) * 100,
        fcp=a['first-contentful-paint']['numericValue'], lcp=a['largest-contentful-paint']['numericValue'],
        tbt=a['total-blocking-time']['numericValue'], cls=a['cumulative-layout-shift']['numericValue'],
        si=a['speed-index']['numericValue'], js=js,
        total=a['total-byte-weight']['numericValue'],
        lcp_el=lcp_nodes(a),
        img_count=len(imgs), img_bytes=sum(i.get('transferSize', 0) for i in imgs),
        img_delivery=a.get('image-delivery-insight', {}).get('displayValue', ''),
        seo_fail=[k for k, v in a.items() if v.get('score') == 0 and k in (
            'document-title', 'meta-description', 'canonical', 'hreflang', 'is-crawlable', 'link-text', 'image-alt', 'robots-txt', 'crawlable-anchors')],
    ))

print('| página | Perf (mediana; min–max) | SEO | FCP (s) | LCP (s) | TBT (ms) | CLS | SI (s) | JS transfer (KB) | peso total (KB) |')
print('|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|')
for name, rs in runs.items():
    m = lambda k: statistics.median(x[k] for x in rs)
    print(f"| `{name.replace('_', '/')}` | {m('perf'):.0f} ({min(x['perf'] for x in rs):.0f}–{max(x['perf'] for x in rs):.0f}) | {m('seo'):.0f} | {m('fcp')/1000:.1f} | {m('lcp')/1000:.1f} | {m('tbt'):.0f} | {m('cls'):.3f} | {m('si')/1000:.1f} | {m('js')/1024:.0f} | {m('total')/1024:.0f} |")
print()
print('Detalle de la primera pasada de cada página:')
print()
for name, rs in runs.items():
    r0 = rs[0]
    print(f"- `{name.replace('_', '/')}` ({len(rs)} pasadas)")
    print(f"  - SEO fallidas: {', '.join(r0['seo_fail']) or 'ninguna'}")
    for el in r0['lcp_el'] or [{}]:
        print(f"  - LCP (`lcp-breakdown-insight`): `{el.get('selector')}` — `{el.get('snippet')}`")
    print(f"  - imágenes (`network-requests`, Image): {r0['img_count']} peticiones, {r0['img_bytes']/1024:.0f} KB transferidos")
    print(f"  - `image-delivery-insight`: {r0['img_delivery'] or '—'}")
