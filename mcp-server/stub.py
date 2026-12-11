# ---------------------------------------------------------------
# MTGReferino — MCP server placeholder stub
#
# This is a minimal stand-in for the real MCP server (Step 9).
# It exposes a tiny HTTP health endpoint on port 8090 so the
# docker-compose service has something to run until the Scryfall
# MCP server is implemented.
# ---------------------------------------------------------------

from http.server import BaseHTTPRequestHandler, HTTPServer
import json


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/health":
            body = json.dumps(
                {"status": "ok", "service": "mcp-server-stub"}
            ).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        else:
            self.send_response(404)
            self.end_headers()

    def log_message(self, format, *args):
        # Silence default request logging.
        return


def main():
    server = HTTPServer(("0.0.0.0", 8090), Handler)
    print("mcp-server-stub listening on :8090")
    server.serve_forever()


if __name__ == "__main__":
    main()
