"""Package the private portal copy as a WordPress plugin zip.
Usage: python build_wp_zip.py <portal_site_dir> <out_zip>
  e.g. python tools/build_wp_zip.py portal-site deliverables/aitutor-portal-wordpress-PRIVATE.zip
The zip holds atp-portal-copy/ (plugin code from tools/wp-plugin/) with the copy in atp-portal-copy/site/.
It contains REAL school data: keep the zip out of git and share it privately."""
import os, sys, zipfile

SITE, OUT = sys.argv[1:3]
HERE = os.path.dirname(os.path.abspath(__file__))
PLUGIN = os.path.join(HERE, 'wp-plugin', 'atp-portal-copy')
SKIP_EXT = ('.php', '.phtml', '.phar', '.htaccess', '.sh', '.py', '.exe')

with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for name in os.listdir(PLUGIN):
        src = os.path.join(PLUGIN, name)
        if name == 'site.htaccess':
            z.write(src, 'atp-portal-copy/site/.htaccess')
        else:
            z.write(src, 'atp-portal-copy/' + name)
    z.writestr('atp-portal-copy/site/index.php', '<?php\n// Silence is golden.\n')
    n = 0
    for root, dirs, files in os.walk(SITE):
        dirs[:] = [d for d in dirs if not d.startswith('.')]
        for f in files:
            if f.startswith('.') or f.lower().endswith(SKIP_EXT) or '${' in f:
                continue  # never ship server code, dot-files or junk captured names inside the copy
            p = os.path.join(root, f)
            z.write(p, 'atp-portal-copy/site/' + os.path.relpath(p, SITE).replace(os.sep, '/'))
            n += 1
print(n, 'site files ->', OUT, os.path.getsize(OUT), 'bytes')
