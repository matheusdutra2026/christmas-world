"""Exercise packaged Python and prepare an offline browser fixture. Requires Python 3.12."""
from pathlib import Path
from zipfile import ZipFile
import json
import sys

apk, folder = map(Path, sys.argv[1:])
folder.mkdir(exist_ok=True, parents=True)
with ZipFile(apk) as bundle:
    assert bundle.testzip() is None
    for abi in ['arm64-v8a', 'x86_64']:
        assert f'lib/{abi}/libpython3.12.so' in bundle.namelist()
    for source in (Path(__file__).resolve().parents[1] / 'public').iterdir():
        data = bundle.read('assets/' + source.name)
        assert data == source.read_bytes(), source
        (folder / source.name).write_bytes(data)
    for part in ('app', 'requirements-common'):
        target = folder / (part + '.zip')
        target.write_bytes(bundle.read(f'assets/chaquopy/{part}.imy'))
        sys.path.insert(0, str(target.resolve()))

import mobile_api
assert 'app.zip' in mobile_api.__file__
code, body = mobile_api.respond('/api/natal')
assert code == 200
(folder / 'natal.json').write_text(body)
for day in range(1, 25):
    status, _ = mobile_api.respond(f'/api/advento/{day}')
    assert status == (200 if day <= json.loads(body)['day'] else 403)
print("APK íntegro, assets conferidos, API empacotada testada nos 24 dias.")
