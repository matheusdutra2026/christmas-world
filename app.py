from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os,json,datetime,random
TZ=datetime.timezone(datetime.timedelta(hours=-3))
MESSAGES=['Que a esperança ilumine sua casa.','Compartilhe um gesto de carinho hoje.','A magia está nos pequenos momentos.','Reserve um momento para agradecer.','Que a paz encontre você.']
class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        now=datetime.datetime.now(TZ)
        target=datetime.datetime(now.year,12,25,tzinfo=TZ)
        if now.date()>target.date(): target=target.replace(year=now.year+1)
        if self.path=='/api/natal':
            data={'seconds':max(0,int((target-now).total_seconds())),'day':min(now.day,24) if now.month==12 else 0,'message':random.Random(now.date().isoformat()).choice(MESSAGES),'date':now.date().isoformat()}
            body=json.dumps(data,ensure_ascii=False).encode()
            self.send_response(200);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Cache-Control','no-store');self.end_headers();self.wfile.write(body)
        else: super().do_GET()
if __name__=='__main__':
    os.chdir(Path(__file__).resolve().parent)
    ThreadingHTTPServer(('0.0.0.0',int(os.environ.get('PORT','8000'))),Handler).serve_forever()
