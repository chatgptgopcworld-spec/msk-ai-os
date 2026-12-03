"""Copy the original aitutorpk.com public pages into the prototype, unchanged in look.
Only links are pointed at local files, live-site analytics is removed, and a bridge script
is added so forms work against the prototype's local data. Bug fixes live in assets/bridge.js."""
import os, re, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'source-mirror', 'original')
DST = os.path.join(HERE, '..', 'prototype')

PAGES = ['index', 'login', 'signup', 'forgot', 'register', 'for-students', 'school-site', 'school-academics',
         'school-admissions', 'school-apply', 'school-status', 'blog', 'post-1', 'post-2', 'post-3']
SLUGS = {'10-proven-study-techniques-every-pakistani-student-should-know': 'post-1.html',
         'board-exam-2026-preparation-strategy-matric': 'post-2.html',
         '9th-class-physics-chapter-summaries': 'post-3.html'}

def link_map(page):
    auth = page in ('login', 'signup', 'forgot')
    school = page.startswith('school-')
    def fix(m):
        attr, url = m.group(1), m.group(2)
        u = url.replace('&amp;', '&')
        if u.startswith(('http://', 'https://')) and 'aitutorpk.com' not in u: return m.group(0)
        if u.startswith(('mailto:', 'tel:', 'javascript:', '#', 'data:')): return m.group(0)
        u = re.sub(r'^https?://(www\.)?aitutorpk\.com', '', u)
        path, _, frag = u.partition('#'); frag = '#' + frag if frag else ''
        p = path.lstrip('./').lstrip('/')
        p = re.sub(r'^\.\./', '', path).lstrip('/')
        out = None
        if p.startswith(('uploads/', 'images/', 'pwa/')): out = p
        elif p in ('', 'index.php') and not school: out = 'index.html'
        elif p.startswith(('auth/login.php', 'blog/author/login.php')) or (p.startswith('login.php') and (auth or school)): out = 'login.html'
        elif p.startswith('auth/register.php') or (p == 'register.php' and auth): out = 'signup.html'
        elif p.startswith('school/register.php') or (p.startswith('register.php') and school): out = 'register.html'
        elif 'forgot_password.php' in p: out = 'forgot.html'
        elif p.startswith('for-students.php'): out = 'for-students.html'
        elif 'post.php?slug=' in p: out = SLUGS.get(p.split('slug=')[1].split('&')[0], 'blog.html')
        elif p in ('blog', 'blog/', 'blog/index.php') or p.startswith('blog/?') or (page == 'blog' and p.startswith('?')): out = 'blog.html'
        elif school or p.startswith('school/websites'):
            if 'admission.php' in p: out = 'school-status.html' if 'status' in p else 'school-apply.html'
            elif 'page=academics' in p: out = 'school-academics.html'
            elif 'page=admissions' in p: out = 'school-admissions.html'
            elif 'index.php' in p or 'code=' in p: out = 'school-site.html'
        if out is None: return m.group(0)
        return f'{attr}="{out}{frag}"'
    return fix

def build():
    for d in ('uploads', 'images', 'pwa'):
        s = os.path.join(SRC, d)
        if os.path.isdir(s): shutil.copytree(s, os.path.join(DST, d), dirs_exist_ok=True)
    for page in PAGES:
        html = open(os.path.join(SRC, page + '.html'), encoding='utf-8').read()
        # remove live-site analytics
        html = re.sub(r'<script async src="https://www\.googletagmanager\.com/gtag/js[^"]*"></script>\s*<script>.*?</script>', '', html, flags=re.S)
        html = re.sub(r'(href|src|action)="([^"]*)"', link_map(page), html)
        html = re.sub(r"url\((['\"]?)/(uploads|images)/", r"url(\1\2/", html)
        html = html.replace('href="/"', 'href="index.html"')
        bridge = f'\n<script src="assets/db.js"></script><script src="assets/portal.js"></script><script src="assets/bridge.js" data-page="{page}"></script>\n'
        html = html.replace('</body>', bridge + '</body>', 1) if '</body>' in html else html + bridge
        open(os.path.join(DST, page + '.html'), 'w', encoding='utf-8').write(html)
        left = sorted(set(re.findall(r'(?:href|src|action)="([^"]*\.php[^"]*)"', html)))
        print(page, 'OK', ('unmapped: ' + ', '.join(left)) if left else '')

if __name__ == '__main__':
    build()
