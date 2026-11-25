"""Export the repository overview with an offline gallery and the interactive offline world atlas."""
import argparse
import base64
from html import escape
import json
from pathlib import Path
import re
import subprocess
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
CSS = """
:root{color-scheme:light dark;--bg:#f0f6f7;--card:#fff;--text:#102e3a;--muted:#44616b;--line:#c5d6da;--link:#005d66}
@media(prefers-color-scheme:dark){:root{--bg:#051721;--card:#0b2835;--text:#e8f4f7;--muted:#bdd0d6;--line:#31515c;--link:#66ebdc}}
*{box-sizing:border-box}html{scroll-behavior:auto}body{margin:0;background:var(--bg);color:var(--text);font:1rem/1.55 Arial,sans-serif}
main{max-width:960px;margin:auto;padding:clamp(16px,4vw,42px);background:var(--card);min-height:100vh;overflow-wrap:anywhere}
h1{margin:0}h1 img{display:block;width:100%;border-radius:12px}h2{font-size:1.4rem;line-height:1.25;margin:1.55em 0 .45em}
a{color:var(--link);text-underline-offset:3px}a:focus-visible,summary:focus-visible{outline:3px solid var(--link);outline-offset:3px}
.gallery{display:flex;flex-wrap:wrap;gap:12px;align-items:start}.gallery a{flex:1 1 145px;max-width:220px}.gallery img{display:block;width:100%;height:auto;border-radius:10px;border:1px solid var(--line)}
.overlay{display:none}.overlay:target{position:fixed;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;background:#061821f5}
.overlay a{display:flex;flex-direction:column;align-items:center;color:white;gap:6px}.overlay img{max-height:calc(95vh - 2.2rem);max-width:96vw;object-fit:contain}
.cta{display:inline-block;background:#007168;color:white;padding:.6em 1em;border-radius:8px;font-weight:700;text-decoration:none}
table{width:100%;border-collapse:collapse}th,td{padding:.6em .5em;vertical-align:top;text-align:left;border-bottom:1px solid var(--line)}
th{color:var(--muted)}pre{background:var(--bg);padding:.8em;white-space:pre-wrap}summary{cursor:pointer;font-weight:700}
.atlas-interactive[hidden]{display:none}#atlas-preview select{max-width:100%;min-height:44px;padding:6px;margin-left:.5em;font:inherit}
.preview-map{margin:1em 0;padding:12px;border:1px solid var(--line);border-radius:10px}
.geo-controls,.geo-footer{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:.6em 0}.geo-control{min-width:44px;min-height:44px;font:inherit}
.geo-heading{font-weight:bold}.geo-info,.geo-footer,.geo-zoom-level{font-size:.88rem}.geo-footer{justify-content:space-between}.geo-scroller{background:#0c2532;border-radius:6px}
.geo-map{display:block;width:100%;max-height:420px;overflow:hidden}.geo-grid{stroke:#41545f;stroke-width:.5}
.geo-region{fill:#45515a;stroke:#9baebb;stroke-width:.75;vector-effect:non-scaling-stroke}.geo-region.interactive{fill:#276578;cursor:pointer}
.geo-region.interactive:is(.selected,:hover,:focus-visible){fill:#3bc7af;stroke:#fff;stroke-width:1.6}.geo-detail-focus .geo-region.interactive:not(.selected){fill:#276578}.geo-drag-enabled{touch-action:none;cursor:grab}
.preview-sources h3{margin-bottom:0}.preview-sources ul{margin-top:.3em}.institution-list{padding-left:1.2em}.institution-list li{margin:.6em 0}
"""
IMAGES = re.compile(r'(<img\b[^>]*?\bsrc=")(docs/repository/[a-z]+\.webp)(")')


def endpoint(url):
    parsed = urlsplit(url)
    if parsed.scheme != 'https' or not parsed.hostname:
        raise ValueError('Expected an HTTPS source')
    return url


def atlas_preview():
    def read(path):
        return json.loads((ROOT / path).read_text())
    base = read('data/geo/world-110m.geojson')
    detail = read('data/geo/world-details.geojson')
    sources = [{'country': row['country_iso2'], 'name': row['original_name'],
                'url': endpoint(row['source_url']), 'date': row['source_checked_on']}
               for row in read('data/governments.json')['entities']]
    model = {'world': {'type': 'FeatureCollection', 'features': detail['features'] + base['features']},
             'codes': read('config/countries.json')['codes'], 'sources': sources}
    data = json.dumps(model, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    scripts = []
    for path in ('osm-map.js', 'maps.js', 'scripts/project_atlas.js'):
        code = (ROOT / path).read_text()
        if '</script' in code.lower():
            raise ValueError(f'Unsafe inline script delimiter in {path}')
        scripts.append('<script>' + code + '</script>')
    institutions = read('data/elections/institutions.json')['bodies']
    rows = []
    for item in institutions:
        name = escape(item['names']['de'])
        news = escape(endpoint(item['news']), quote=True)
        source = escape(endpoint(item['source']), quote=True)
        rows.append(f'<li><strong>{name}</strong> · <a href="{news}">Nachrichten</a> · <a href="{source}">Institutionelle Quelle</a></li>')
    return ('<section id="atlas-preview"><h2>Weltatlas ausprobieren</h2>'
            '<div class="atlas-interactive" hidden><label>Land <select></select></label>'
            '<div class="preview-map"></div><div class="preview-sources" aria-live="polite"></div></div>'
            '<noscript>Für die interaktive Karte bitte diese HTML-Datei in einem Browser mit JavaScript öffnen.</noscript>'
            '<details><summary>Nachrichten und Quellen der internationalen Institutionen</summary>'
            '<ul class="institution-list">' + ''.join(rows) + '</ul></details></section>'
            + '<script type="application/json" id="atlas-data">' + data + '</script>' + ''.join(scripts))


def render(apk_link=None):
    if apk_link and (urlsplit(apk_link).scheme != 'https' or not urlsplit(apk_link).hostname):
        raise ValueError('The optional download link must use HTTPS.')
    body = subprocess.check_output(['pandoc', '--from=gfm', '--to=html5', '--no-highlight',
                                    '--wrap=none', 'README.md'], cwd=ROOT, text=True)
    gallery = []
    def expand(match):
        path, image_markup = match.groups()
        key = 'bild-' + Path(path).stem
        gallery.append(f'<aside id="{key}" class="overlay"><a href="#galerie">{image_markup}<span>Zur Galerie zurück</span></a></aside>')
        return f'<a href="#{key}">{image_markup}</a>'
    body = re.sub(r'<a href="(docs/repository/[a-z]+\.webp)">(\s*<img\s[^>]*>\s*)</a>', expand, body)
    if not gallery:
        raise ValueError('README image gallery missing')
    body = re.sub(r'<p>\s*(<a href="#bild-)',r'<p class="gallery" id="galerie">\1',body)
    def embed(match):
        prefix, path, suffix = match.groups()
        return prefix + 'data:image/webp;base64,' + base64.b64encode((ROOT/path).read_bytes()).decode('ascii') + suffix
    body = IMAGES.sub(embed, body + '\n'.join(gallery))
    title_end = body.index('</h1>') + len('</h1>')
    local_note = '<p>Diese Projektübersicht und ihre Bilder lassen sich offline öffnen. Für Links zum privaten GitHub-Repository ist ein berechtigtes Konto erforderlich.</p>'
    if apk_link:
        local_note += '<p><a class="cta" href="' + escape(apk_link, quote=True) + '">Test-APK Lab 0.1.38 in ChatGPT öffnen</a></p>'
    local_note += '<p><a href="#atlas-preview">Weltatlas und internationale Quellen öffnen</a></p>'
    body = body[:title_end] + local_note + body[title_end:]
    body = re.sub(r'href="https://github\.com/chekento/politicsfeed/blob/[^"]+/docs/PROGRESS-DETAIL\.md"', 'href="#projektstand"', body)
    # A loopback link in the README refers solely to a user's own development server.
    body = body.replace('<a href="http://127.0.0.1:8000/">127.0.0.1:8000</a>', '<code>127.0.0.1:8000</code>')
    progress = json.loads((ROOT/'docs/PROGRESS-DETAIL.json').read_text())
    groups = []
    for group in progress['targets']:
        rows = []
        for item in group['items']:
            value = 'Offen' if item['percent'] is None else f"{item['percent']:.1f} %".replace('.', ',')
            rows.append('<tr><td>'+escape(item['task'])+'</td><td>'+value+'</td></tr>')
        groups.append('<details><summary>'+escape(group['target'])+'</summary><table><thead><tr><th>Teilziel</th><th>Stand</th></tr></thead><tbody>'+''.join(rows)+'</tbody></table></details>')
    body += atlas_preview()
    body += '<section id="projektstand"><h2>Entwicklungsstand im Detail</h2><p>'+escape(progress['method'])+'</p>'+''.join(groups)+'</section>'
    return '<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PoliticsFeed · Projektübersicht</title><style>'+CSS+'</style><main>'+body+'</main></html>'


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--lab-download', help='Optional HTTPS link to the existing Lab 0.1.38 test file')
    args = parser.parse_args()
    args.output.write_text(render(args.lab_download), encoding='utf-8')
