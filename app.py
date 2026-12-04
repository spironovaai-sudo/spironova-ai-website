"""Serve the website locally with Python's standard library."""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit


PAGE_FILES = {
    "/products": "/index.html",
    "/services": "/index.html",
    "/websites": "/index.html",
    "/mentor": "/index.html",
    "/resources": "/index.html",
    "/about": "/index.html",
    "/contact": "/contact.html",
    "/privacy": "/privacy.html",
    "/terms": "/terms.html",
}


class PreviewHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        route = urlsplit(path).path.rstrip("/")
        return super().translate_path(PAGE_FILES.get(route, path))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    public = Path(__file__).resolve().parent / "public"
    handler = partial(PreviewHandler, directory=str(public))
    with ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
        print(f"Spironova AI: http://localhost:{args.port}", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
