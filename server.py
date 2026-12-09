from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import argparse
import json
import re
import sqlite3
import webbrowser

ROOT = Path(__file__).resolve().parent
TOPICS = {
    'Opportunity', 'Event collaboration', 'Event registration',
    'General enquiry', 'Join the community',
}

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT / 'site'), **kwargs)

    def do_POST(self):
        if self.path not in ('/api/contact', '/api/newsletter'):
            return self.send_error(404)
        if self.headers.get_content_type() != 'application/json':
            return self.send_error(415)
        origin = self.headers.get('Origin')
        if origin and urlsplit(origin).netloc != self.headers.get('Host'):
            return self.send_error(403)
        try:
            size = int(self.headers.get('Content-Length', 0))
            if not 0 < size <= 32768:
                return self.send_error(413)
            data = json.loads(self.rfile.read(size))
            email = data['email'].strip().lower()
            if len(email) > 254 or not re.fullmatch(r'[^@\s]+@[^@\s]+\.[^@\s]+', email):
                raise ValueError()
            if self.path == '/api/newsletter':
                events = data.get('events') == 'on'
                monthly = data.get('monthly') == 'on'
                if not (events or monthly):
                    raise ValueError()
                sql = '''INSERT INTO subscribers VALUES (?, ?, ?)
                         ON CONFLICT(email) DO UPDATE SET events=excluded.events, monthly=excluded.monthly'''
                values = (email, events, monthly)
            else:
                topic, message = data['topic'], data['message'].strip()
                if topic not in TOPICS or not 0 < len(message) <= 4000:
                    raise ValueError()
                sql = 'INSERT INTO enquiries (email, topic, message) VALUES (?, ?, ?)'
                values = (email, topic, message)
        except (KeyError, TypeError, AttributeError, ValueError):
            return self.send_error(400)
        try:
            with sqlite3.connect(self.server.database) as db:
                db.execute(sql, values)
        except sqlite3.Error:
            return self.send_error(503)
        self.send_response(204)
        self.end_headers()

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=8764)
    parser.add_argument('--database', default=ROOT / 'community.sqlite3')
    parser.add_argument('--open', action='store_true')
    config = parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1', config.port), Handler) as server:
        server.database = config.database
        with sqlite3.connect(config.database) as db:
            db.executescript('''
                CREATE TABLE IF NOT EXISTS subscribers(email TEXT PRIMARY KEY, events INTEGER NOT NULL, monthly INTEGER NOT NULL);
                CREATE TABLE IF NOT EXISTS enquiries(id INTEGER PRIMARY KEY, email TEXT, topic TEXT, message TEXT);
            ''')
        url = f'http://127.0.0.1:{server.server_port}/'
        print(url, flush=True)
        if config.open:
            webbrowser.open(url)
        server.serve_forever()
