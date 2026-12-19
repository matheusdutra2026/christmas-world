from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from content import MESSAGES, STORIES

TZ = ZoneInfo('America/Sao_Paulo')


def status(now):
    now = now.astimezone(TZ)
    target = datetime(now.year, 12, 25, tzinfo=TZ)
    if now.date() > target.date():
        target = target.replace(year=now.year + 1)
    midnight = now.replace(hour=0, minute=0, second=0, microsecond=0) + timedelta(days=1)
    return dict(seconds=max(0, int((target-now).total_seconds())),
                day=min(now.day, 24) if now.month == 12 else 0,
                message=MESSAGES[now.date().toordinal() % len(MESSAGES)],
                date=now.date().isoformat(), refresh=(midnight-now).total_seconds())


def surprise(now, day):
    info = status(now)
    if not 1 <= day <= info['day']:
        return None
    index, kind = divmod(day - 1, 3)
    return dict(year=info['date'][:4], kind=['ornament', 'story', 'card'][kind],
                value=STORIES[index] if kind == 1 else index)

def api_response(path, now):
    """Single route table for HTTP and the offline Android transport."""
    import re
    if path == '/api/natal':
        return 200, status(now)
    match = re.fullmatch(r'/api/advento/([1-9]|1[0-9]|2[0-4])', path)
    if not match:
        return 404, {'error': 'Rota inválida'}
    data = surprise(now, int(match[1]))
    return (200, data) if data else (403, {'error': 'Data indisponível'})
