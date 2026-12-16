from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os, json, datetime
class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/api/natal':
            now = datetime.datetime.now(datetime.timezone.utc)
            target = datetime.datetime(now.year,12,25,3,tzinfo=datetime.timezone.utc)
            if now > target: target = target.replace(year=now.year+1)
            data=json.dumps({'seconds':int((target-now).total_seconds())}).encode()
            self.send_response(200); self.send_header('Content-Type','application/json'); self.end_headers(); self.wfile.write(data)
        else: super().do_GET()
if __name__=='__main__':
    os.chdir(Path(__file__).resolve().parent)
    ThreadingHTTPServer(('0.0.0.0',int(os.environ.get('PORT','8000'))),Handler).serve_forever()
