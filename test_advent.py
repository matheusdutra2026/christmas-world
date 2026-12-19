import unittest
from datetime import datetime, timezone
from advent import status, surprise


class CalendarTests(unittest.TestCase):
    def at(self, stamp):
        return datetime.fromisoformat(stamp).replace(tzinfo=timezone.utc)

    def test_midnight(self):
        before = self.at('2026-12-01T02:59:59')
        after = self.at('2026-12-01T03:00:00')
        self.assertIsNone(surprise(before, 1))
        self.assertEqual(status(before)['refresh'], 1)
        self.assertEqual(surprise(after, 1)['kind'], 'ornament')
        self.assertNotEqual(status(before)['message'], status(after)['message'])
        self.assertIsNone(surprise(after, 2))
        self.assertIsNone(surprise(after, 0))

    def test_christmas(self):
        self.assertEqual(status(self.at('2026-12-25T02:59:59'))['seconds'], 1)
        now = self.at('2026-12-25T03:00:00')
        self.assertEqual(status(now)['seconds'], 0)
        self.assertEqual(status(now)['day'], 24)
        self.assertIsNone(surprise(now, 25))
        self.assertEqual(len({str(surprise(now, i)) for i in range(1, 25)}), 24)
        self.assertGreater(status(self.at('2026-12-26T03:00:00'))['seconds'], 0)
        self.assertEqual(status(self.at('2027-01-01T03:00:00'))['day'], 0)


class ServerTests(unittest.TestCase):
    def test_api_uses_only_server_time(self):
        from datetime import datetime
        from threading import Thread
        from urllib.request import urlopen
        from urllib.error import HTTPError
        import json
        from app import Handler, ThreadingHTTPServer, TZ

        class LocalHandler(Handler):
            offset = datetime(2026, 12, 1, 12, tzinfo=TZ) - datetime.now(TZ)

        with ThreadingHTTPServer(('127.0.0.1', 0), LocalHandler) as server:
            thread = Thread(target=server.serve_forever, daemon=True)
            thread.start()
            url = f'http://127.0.0.1:{server.server_port}/api/'
            try:
                with urlopen(url + 'natal?date=2026-12-24') as res:
                    self.assertEqual(json.load(res)['day'], 1)
                with urlopen(url + 'advento/1') as res:
                    self.assertEqual(json.load(res)['kind'], 'ornament')
                with self.assertRaises(HTTPError) as error:
                    urlopen(url + 'advento/2?date=2026-12-24')
                self.assertEqual(error.exception.code, 403)
            finally:
                server.shutdown()
                thread.join()

    def test_rejects_malformed_advent_paths(self):
        from advent import api_response, TZ
        now = datetime(2026, 12, 24, tzinfo=TZ)
        for suffix in ['0', '25', 'foo/1', '00123', '1/2', '1/', '-1', '']:
            with self.subTest(suffix=suffix):
                self.assertEqual(api_response('/api/advento/' + suffix, now)[0], 404)
        for day in range(1, 25):
            self.assertEqual(api_response(f'/api/advento/{day}', now)[0], 200)
