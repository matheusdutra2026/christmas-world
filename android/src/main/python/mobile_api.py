import json
from datetime import datetime
from advent import TZ, api_response


def respond(path):
    code, data = api_response(path, datetime.now(TZ))
    return code, json.dumps(data)
