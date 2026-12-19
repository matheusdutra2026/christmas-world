import argparse
import json
import os
from datetime import datetime, timedelta
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

from advent import TZ, status, surprise

PUBLIC = Path(__file__).resolve().parent / "public"


class Handler(SimpleHTTPRequestHandler):
    offset = timedelta()

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(PUBLIC), **kwargs)

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == '/vila.html':
            self.send_response(302)
            self.send_header('Location', '/#vila')
            self.end_headers()
            return
        if not path.startswith('/api/'):
            return super().do_GET()
        now = datetime.now(TZ) + self.offset
        if path == '/api/natal':
            data = status(now)
        elif path.startswith('/api/advento/') and path.split('/')[-1].isdecimal():
            data = surprise(now, int(path.split('/')[-1][:4]))
        else:
            return self.send_error(404)
        body = json.dumps(data or {'error': 'Data indisponível'}).encode()
        self.send_response(200 if data else 403)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--dev-at', type=datetime.fromisoformat)
    args = parser.parse_args()
    if args.dev_at:
        Handler.offset = args.dev_at.replace(tzinfo=TZ) - datetime.now(TZ)
    host = '127.0.0.1' if args.dev_at or 'PORT' not in os.environ else '0.0.0.0'
    ThreadingHTTPServer((host, int(os.environ.get('PORT', 8000))), Handler).serve_forever()
