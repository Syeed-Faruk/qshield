import json, sqlite3, time
from contextlib import closing

def _db():
    c = sqlite3.connect("qshield.db")
    c.execute("CREATE TABLE IF NOT EXISTS runs(id INTEGER PRIMARY KEY, at REAL, stats TEXT)")
    return c

def save(stats):
    with closing(_db()) as c, c:
        c.execute("INSERT INTO runs(at,stats) VALUES(?,?)", (time.time(), json.dumps(stats)))

def recent(limit=-1):
    with closing(_db()) as c:
        q = c.execute("SELECT id,at,stats FROM runs ORDER BY id DESC LIMIT ?", (limit,))
        return [dict(id=i, at=a, **json.loads(s)) for i, a, s in q]
