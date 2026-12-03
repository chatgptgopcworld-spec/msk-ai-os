"""Build a static copy of one captured portal role into the shared private site.
Usage: python build_portal.py <role> <captured_dir> <site_dir>
  e.g. python build_portal.py teacher source-mirror/portals/teacher portal-site

Layout (deployment root = <site_dir>):
  /<role>/school/...           the role's shell + pages, laid out like the live site (.php -> .html)
  /uploads, /images, ...       images and other assets, shared by all roles (list: source-mirror/portal-assets.txt)
  /_shared/<hash>.css|.js      big inline <style>/<script> blocks, stored once and shared by every page
  /_local/portal-local.js      the in-browser form engine; /_local/variants-<role>.js maps filters to captured pages
Each role has its own folder because the live server returns different content for the same URL per role.
Captured extras (<captured_dir>-extra/bundle-*.json + source-mirror/<role>-extra-urls.json) become variant pages.
Analytics is removed."""
import os, re, sys, json, glob, hashlib, shutil, posixpath, urllib.parse

ROLE, CAP, SITE = sys.argv[1:4]
HOST = 'https://aitutorpk.com'
HERE = os.path.dirname(os.path.abspath(__file__))
ASSET_LIST = os.path.join(HERE, '..', 'source-mirror', 'portal-assets.txt')

def local(p):
    p = p.split('?')[0].split('#')[0]
    if p.endswith('/') or p == '': p += 'index.php'
    return re.sub(r'\.php$', '.html', p)

def canon(q):
    return urllib.parse.urlencode(sorted((k, v) for k, v in urllib.parse.parse_qsl(q) if v != ''))

def variant_file(path, q):
    """live path + query -> site path (role-prefixed) of the captured page"""
    base = '/' + ROLE + '/' + local(path.lstrip('/'))
    if not canon(q): return base
    return base[:-5] + '__' + hashlib.md5(canon(q).encode()).hexdigest()[:10] + '.html'

def rel(target, page_site_path):
    return posixpath.relpath(target, posixpath.dirname(page_site_path))

VARIANTS, assets = {}, set()
os.makedirs(os.path.join(SITE, '_shared'), exist_ok=True)

def share_blocks(html, page_site_path):
    def sub(m):
        tag, attrs, body = m.group(1).lower(), m.group(2), m.group(3)
        if len(body) < 1500 or re.search(r'\bsrc=|type=["\'](?!text/javascript|module)', attrs or ''): return m.group(0)
        ext = 'css' if tag == 'style' else 'js'
        name = hashlib.md5(body.encode()).hexdigest()[:16] + '.' + ext
        f = os.path.join(SITE, '_shared', name)
        if not os.path.exists(f): open(f, 'w', encoding='utf-8').write(body)
        href = rel('/_shared/' + name, page_site_path)
        if tag == 'style': return f'<link rel="stylesheet" href="{href}">'
        return f'<script{attrs} src="{href}"></script>'
    return re.sub(r'<(style|script)\b([^>]*)>(.*?)</\1>', sub, html, flags=re.S | re.I)

def fix_links(html, page_url, page_site_path):
    def sub(m):
        attr, q, url = m.group(1), m.group(2), m.group(3)
        if url.startswith(('data:', 'mailto:', 'tel:', 'javascript:', '#', 'blob:', '$', '{')) or not url: return m.group(0)
        absu = urllib.parse.urljoin(page_url, url.replace('&amp;', '&'))
        if not re.match(r'https?://(www\.)?aitutorpk\.com/', absu): return m.group(0)
        sp = urllib.parse.urlsplit(absu); path = sp.path
        if path.endswith('.php') or path.endswith('/'):
            p = path + ('index.php' if path.endswith('/') else '')
            target = VARIANTS.get(p, {}).get(canon(sp.query)) or variant_file(p, '')
        elif path.endswith('.html') and path.startswith(('/school/', '/student/', '/parent/', '/board/', '/teacher/')):
            target = '/' + ROLE + path  # menu entry already rewritten to .html
        else:
            assets.add(HOST + path); target = path
        return f'{attr}={q}{rel(target, page_site_path)}{q}'
    html = re.sub(r'<script async src="https://www\.googletagmanager\.com/gtag/js[^"]*"></script>\s*<script>.*?</script>', '', html, flags=re.S)
    # live QR check-in/out links carry a real key: point them at the local copy page instead
    html = re.sub(r"https://(?:www\.)?aitutorpk\.com/school/staff_qr_checkin\.php[^'\"]*", 'staff_qr_checkin.html', html)
    # printed staff QR images encode the live link too: encode the private copy's page instead
    html = re.sub(r'https%3A%2F%2F(?:www\.)?aitutorpk\.com%2Fschool%2Fstaff_qr_checkin\.php[^"\'&]*',
                  urllib.parse.quote('https://institute-portal-pk.netlify.app/teacher/school/staff_qr_checkin.html', safe=''), html)
    # no service worker in the copy: drop the PWA install script and manifest
    html = re.sub(r'<script src="/pwa/pwa-install\.js"></script>|<link rel="manifest" href="/pwa/manifest\.json">', '', html)
    html = re.sub(r'\b(src|href|action)=(["\'])([^"\']*)\2', sub, html)
    head = (f'<script src="{rel("/_local/variants-" + ROLE + ".js", page_site_path)}"></script>'
            f'<script src="{rel("/_local/portal-local.js", page_site_path)}"></script>')
    html = re.sub(r'(<head[^>]*>)', lambda m: m.group(1) + head, html, count=1)
    return share_blocks(html, page_site_path)

def write(site_path, html):
    out = os.path.join(SITE, site_path.lstrip('/'))
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(html)

# ---- inputs
menu = json.load(open(os.path.join(CAP, '_menu.html'), encoding='utf-8'))
shp = os.path.join(CAP, '_shell.html')
SHELL = open(shp).read().strip() if os.path.exists(shp) else '/school/dashboard.php'
shell_url = HOST + SHELL
extra = {}
xl = os.path.join(HERE, '..', 'source-mirror', ROLE + '-extra-urls.json')
if os.path.exists(xl):
    urls = json.load(open(xl, encoding='utf-8')); bodies = {}
    for b in glob.glob(os.path.join(CAP + '-extra', 'bundle-*.json')): bodies.update(json.load(open(b, encoding='utf-8')))
    for i, u in enumerate(urls):
        body = bodies.get('x%d' % i)
        if body is None or body.lstrip()[:1] != '<': continue  # PDFs / JSON replies are not pages
        sp = urllib.parse.urlsplit(u); path = sp.path + ('index.php' if sp.path.endswith('/') else '')
        vf = variant_file(path, sp.query)
        VARIANTS.setdefault(path, {})[canon(sp.query)] = vf
        extra[vf] = (u, body)

# ---- recorded AJAX replies (GET only): live path?canon-query -> body
AJAX = {}
for b in glob.glob(os.path.join(CAP + '-ajax', 'bundle-*.json')):
    for u, body in json.load(open(b, encoding='utf-8')).get('ajax', {}).items():
        if u.startswith('POST?'): AJAX['POST?' + canon(u[5:])] = body; continue  # read-only POST reply, keyed by its form body
        sp = urllib.parse.urlsplit(urllib.parse.urljoin(HOST + '/', u))
        AJAX[sp.path + '?' + canon(sp.query)] = body

# ---- engine
os.makedirs(os.path.join(SITE, '_local'), exist_ok=True)
shutil.copy(os.path.join(HERE, 'portal-local.js'), os.path.join(SITE, '_local', 'portal-local.js'))
open(os.path.join(SITE, '_local', 'variants-' + ROLE + '.js'), 'w', encoding='utf-8').write(
    'window.ATP_VARIANTS=Object.assign(window.ATP_VARIANTS||{},' +
    json.dumps({'/' + ROLE + p.replace('.php', '.html'): d for p, d in VARIANTS.items()}) + ');' +
    'window.ATP_ROLE=' + json.dumps(ROLE) + ';window.ATP_AJAX=Object.assign(window.ATP_AJAX||{},' + json.dumps(AJAX) + ');')

# ---- shell: menu entries point at the local pages
shell = open(os.path.join(CAP, '_dashboard.html'), encoding='utf-8').read()
shell_site = '/' + ROLE + '/' + local(SHELL.lstrip('/'))
for k, src in menu.items():
    for s in (src.replace('/', '\\/'), src):
        shell = shell.replace(f'"{s}"', f'"{local(src)}"').replace(f"'{s}'", f"'{local(src)}'")
write(shell_site, fix_links(shell, shell_url, shell_site))
n = 0
for k, src in menu.items():
    f = os.path.join(CAP, k + '.html')
    if not os.path.exists(f): print('missing', k); continue
    url = urllib.parse.urljoin(shell_url, src); sp = '/' + ROLE + '/' + local(urllib.parse.urlsplit(url).path.lstrip('/'))
    write(sp, fix_links(open(f, encoding='utf-8').read(), url, sp)); n += 1
for vf, (u, body) in extra.items():
    if '__' not in vf and os.path.exists(os.path.join(SITE, vf.lstrip('/'))): continue  # menu page wins
    write(vf, fix_links(body, u, vf))
old = set(open(ASSET_LIST).read().split()) if os.path.exists(ASSET_LIST) else set()
open(ASSET_LIST, 'w').write('\n'.join(sorted(old | {a for a in assets if '${' not in a})))
print(ROLE, n, 'pages,', len(extra), 'extra pages,', len(assets), 'assets; shell at', shell_site)
