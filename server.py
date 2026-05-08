import json
import os
from http.server import HTTPServer, SimpleHTTPRequestHandler

DB_FILE = 'db.json'
PORT = 8001

class DatabaseHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        SimpleHTTPRequestHandler.end_headers(self)

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def do_GET(self):
        if self.path == '/api/db':
            try:
                with open(DB_FILE, 'r') as f:
                    data = json.load(f)
            except FileNotFoundError:
                data = { 'users': [], 'students': [] }
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps(data).encode())
        else:
            super().do_GET()

    def do_POST(self):
        if self.path in ['/api/users', '/api/students']:
            length = int(self.headers.get('Content-Length', 0))
            raw_body = self.rfile.read(length)
            try:
                entity = json.loads(raw_body.decode())
            except json.JSONDecodeError:
                self.send_response(400)
                self.end_headers()
                return

            if not os.path.exists(DB_FILE):
                db = { 'users': [], 'students': [] }
            else:
                with open(DB_FILE, 'r') as f:
                    db = json.load(f)

            key = 'users' if self.path.endswith('/users') else 'students'
            db.setdefault(key, []).append(entity)

            with open(DB_FILE, 'w') as f:
                json.dump(db, f, indent=2)

            self.send_response(201)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps(entity).encode())
        else:
            super().do_POST()

if __name__ == '__main__':
    server_address = ('', PORT)
    httpd = HTTPServer(server_address, DatabaseHandler)
    print(f'Serving on http://localhost:{PORT}')
    httpd.serve_forever()
