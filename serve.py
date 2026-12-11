"""Serve the party register, including on a tablet connected to the same Wi-Fi."""
import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit


class RegisterHandler(BaseHTTPRequestHandler):
    def serve_register(self, include_body):
        if urlsplit(self.path).path not in {"/", "/Santa-list.html"}:
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(self.server.register)))
        self.end_headers()
        if include_body:
            self.wfile.write(self.server.register)

    def do_GET(self):
        self.serve_register(True)

    def do_HEAD(self):
        self.serve_register(False)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bind", default="127.0.0.1", help="Computer address on which to serve the list")
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    html = Path(__file__).with_name("Santa-list.html").read_bytes()
    with ThreadingHTTPServer((args.bind, args.port), RegisterHandler) as server:
        server.register = html
        print(f"Serving Santa’s register at http://{args.bind}:{server.server_port}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
