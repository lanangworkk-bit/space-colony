import json
import os
import subprocess
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.join(ROOT_DIR, "frontend")
DATA_DIR = os.path.join(ROOT_DIR, "data")
PORT = 8080


def find_engine_binary():
    candidates = ["space_colony.exe", "space_colony"] if os.name == "nt" else ["space_colony", "space_colony.exe"]
    for name in candidates:
        full_path = os.path.join(ROOT_DIR, name)
        if os.path.isfile(full_path):
            return full_path
    return None


class ColonyRequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=FRONTEND_DIR, **kwargs)

    def send_json(self, status_code, payload_bytes):
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(payload_bytes)))
        self.end_headers()
        self.wfile.write(payload_bytes)

    def do_GET(self):
        if self.path == "/data/sample_state.json":
            sample_path = os.path.join(DATA_DIR, "sample_state.json")
            if not os.path.isfile(sample_path):
                err = json.dumps({"ok": False, "message": "sample_state.json not found."}).encode("utf-8")
                self.send_json(404, err)
                return
            with open(sample_path, "rb") as f:
                self.send_json(200, f.read())
            return

        if self.path == "/api/health":
            binary = find_engine_binary()
            info = json.dumps({
                "ok": True,
                "engineReady": binary is not None,
                "binary": os.path.basename(binary) if binary else None
            }).encode("utf-8")
            self.send_json(200, info)
            return

        super().do_GET()

    def do_POST(self):
        if self.path != "/api":
            err = json.dumps({"ok": False, "message": "Endpoint tidak ditemukan."}).encode("utf-8")
            self.send_json(404, err)
            return

        length = int(self.headers.get("Content-Length", 0))
        raw_body = self.rfile.read(length)
        try:
            body = json.loads(raw_body.decode("utf-8"))
        except (ValueError, UnicodeDecodeError):
            err = json.dumps({"ok": False, "message": "Payload JSON tidak valid."}).encode("utf-8")
            self.send_json(400, err)
            return

        cmd = str(body.get("cmd", "")).strip()
        args = [str(item) for item in body.get("args", [])]
        if not cmd:
            err = json.dumps({"ok": False, "message": "Perintah API kosong."}).encode("utf-8")
            self.send_json(400, err)
            return

        binary = find_engine_binary()
        if binary is None:
            err = json.dumps({
                "ok": False,
                "engineMissing": True,
                "message": "Binary C 'space_colony.exe' belum dikompilasi. Instal GCC lalu jalankan 'make' di folder proyek, atau gunakan Preview UI Snapshot."
            }).encode("utf-8")
            self.send_json(200, err)
            return

        try:
            proc = subprocess.run(
                [binary, "--api", cmd, *args],
                cwd=ROOT_DIR,
                capture_output=True,
                text=True,
                timeout=10
            )
        except Exception as exc:
            err = json.dumps({"ok": False, "message": f"Gagal menjalankan engine C: {exc}"}).encode("utf-8")
            self.send_json(500, err)
            return

        output = proc.stdout.strip()
        if not output.startswith("{"):
            err = json.dumps({
                "ok": False,
                "message": f"Output engine C tidak valid (exit {proc.returncode}).",
                "stderr": proc.stderr
            }).encode("utf-8")
            self.send_json(500, err)
            return

        self.send_json(200, output.encode("utf-8"))


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", PORT), ColonyRequestHandler)
    print(f"NOVA-7 Relay Server aktif di http://localhost:{PORT}")
    print("Tekan Ctrl+C untuk berhenti.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer dihentikan.")
        sys.exit(0)
