#!/usr/bin/env python3
"""Tiny static server for the Hunarmand Punjab homepage copy.

Serves this folder with a single-page-app fallback: any path that is not a real
file is answered with index.html, so React Router handles routes like /courses,
/about-Us or /login even on a direct open or a refresh.

    python serve.py            # http://127.0.0.1:5202
    python serve.py 8080       # choose another port
"""
import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))

# Logged-in Candidate Portal (after-paid state): serve the saved static snapshots
# at their real live routes, so the local copy is the complete site incl. the portal.
# The backend is disabled, so React can't render these live; these snapshots stand in.
PORTAL_ROUTES = {
    '/admission-result': '/candidate-portal/admission-details.html',
    '/profile':          '/candidate-portal/my-profile.html',
    '/payments':         '/candidate-portal/fee-challans.html',
    '/progress':         '/candidate-portal/my-progress.html',
    '/complaints':       '/candidate-portal/complaints-help.html',
}


class SpaHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        # Local preview: always revalidate so edits to the s4w-*.js shims show on a normal reload.
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def do_GET(self):
        path = self.translate_path(self.path)
        clean = self.path.split('?')[0].rstrip('/')
        # Candidate Portal routes -> the saved after-paid snapshots.
        if clean in PORTAL_ROUTES:
            self.path = PORTAL_ROUTES[clean]
            return super().do_GET()
        # /dev-admin and /dev-admin/ -> the admin panel (dev-admin/index.html)
        if self.path.split('?')[0].rstrip('/') == '/dev-admin':
            q = self.path[len(self.path.split('?')[0]):]
            self.path = '/dev-admin/index.html' + q
            return super().do_GET()
        if not os.path.exists(path) or os.path.isdir(path):
            # A real sub-folder that has its own index.html (e.g. candidate-portal/)
            # -> serve that, don't fall through to the SPA.
            if os.path.isdir(path) and os.path.exists(os.path.join(path, 'index.html')):
                self.path = self.path.split('?')[0].rstrip('/') + '/index.html'
                return super().do_GET()
            # Not a real file: let the SPA's index.html handle the route.
            if not (self.path.startswith('/static/') or self.path.startswith('/images/')):
                self.path = '/index.html'
        return super().do_GET()


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5202
    httpd = ThreadingHTTPServer(('127.0.0.1', port), SpaHandler)
    print(f'Serving {ROOT} at http://127.0.0.1:{port}/  (Ctrl+C to stop)')
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
