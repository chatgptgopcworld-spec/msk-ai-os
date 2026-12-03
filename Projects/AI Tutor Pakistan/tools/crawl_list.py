"""List the extra read-only URLs a captured portal needs: linked .php sub-pages and GET-filter variants.
Usage: python crawl_list.py <captured_dir> <base_path> > urls.json
Anything that could change data (delete, remove, logout, approve, reject, reset, deactivate, action=...) is skipped."""
import os, re, sys, json, glob, html as H, urllib.parse

CAP, BASE = sys.argv[1], sys.argv[2]
menu = json.load(open(os.path.join(CAP, '_menu.html'), encoding='utf-8'))
SHELL = open(os.path.join(CAP, '_shell.html')).read().strip() if os.path.exists(os.path.join(CAP, '_shell.html')) else f'/{BASE}/dashboard.php'
src_of = {k: urllib.parse.urljoin('https://aitutorpk.com' + SHELL, v) for k, v in menu.items()}
UNSAFE = re.compile(r'check_?in|check_?out|qr_|[?&]k=|token|delete|remove|logout|deactivat|activate|approve|reject|reset|action=|do=|toggle|publish|unassign|assign|send|mark|pay|collect|generate|cancel|restore|archive|clear|import|sync|update|save|add=|create', re.I)
urls = {}
for k, page in src_of.items():
    f = os.path.join(CAP, k + '.html')
    if not os.path.exists(f): continue
    t = open(f, encoding='utf-8').read()
    for href in re.findall(r'href=["\']([^"\'#]+\.php(?:\?[^"\'#]*)?)["\']', t):
        u = urllib.parse.urljoin(page, H.unescape(href))
        if 'aitutorpk.com' in u and not UNSAFE.search(u.split('aitutorpk.com', 1)[1]): urls[u] = 1
    # GET forms: one variant per option of each select (the other fields left at their defaults)
    for attrs, body in re.findall(r'<form\b([^>]*)>(.*?)</form>', t, re.S):
        if re.search(r'method=["\']?post', attrs, re.I): continue
        act = re.search(r'action=["\']([^"\']*)', attrs)
        target = urllib.parse.urljoin(page, H.unescape(act.group(1))) if act and act.group(1) else page.split('?')[0]
        hidden = dict(re.findall(r'<input[^>]*type=["\']hidden["\'][^>]*name=["\']([^"\']+)["\'][^>]*value=["\']([^"\']*)', body))
        for name, opts in re.findall(r'<select[^>]*name=["\']([^"\']+)["\'][^>]*>(.*?)</select>', body, re.S):
            for v in re.findall(r'<option[^>]*value=["\']([^"\']+)["\']', opts)[:60]:
                q = dict(hidden); q[name] = H.unescape(v)
                u = target + '?' + urllib.parse.urlencode(q)
                if not UNSAFE.search(urllib.parse.urlencode(q)): urls[u] = 1
print(json.dumps(sorted(urls)))
