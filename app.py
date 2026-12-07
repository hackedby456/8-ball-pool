"""Local-only Mpro1 chat server. It never calls an external AI API."""
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

import torch

from mpro1.model import Mpro1

ROOT = Path(__file__).parent
CHECKPOINT = ROOT / "checkpoints" / "mpro1.pt"
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
model = None
model_info = {}


def load_model():
    global model, model_info
    if not CHECKPOINT.exists():
        model = None
        model_info = {}
        return
    try:
        try:
            payload = torch.load(CHECKPOINT, map_location=DEVICE, weights_only=True)
        except TypeError:
            payload = torch.load(CHECKPOINT, map_location=DEVICE)
        model = Mpro1(**payload["config"]).to(DEVICE)
        model.load_state_dict(payload["model"])
        model.eval()
        model_info = {k: payload.get(k) for k in ("step", "train_loss", "val_loss")}
    except Exception as exc:
        model = None
        model_info = {"error": str(exc)}


def reply(prompt):
    if model is None:
        return ("Mpro1 is installed, but it has not been trained yet. Add text files to the data folder "
                "and run the training command in the README. I won't pretend random weights are a trained AI.")
    encoded = list(("User: " + prompt.strip() + "\nMpro1: ").encode("utf-8"))
    context = torch.tensor([encoded], dtype=torch.long, device=DEVICE)
    with torch.no_grad():
        result = model.generate(context, max_new_tokens=220, temperature=0.8, top_k=40)[0].tolist()
    new_bytes = bytes(result[len(encoded):])
    text = new_bytes.decode("utf-8", errors="replace").split("\nUser:", 1)[0].strip()
    return text or "I don't have a response yet. The model may need more training data."


class Handler(BaseHTTPRequestHandler):
    def send_json(self, status, data):
        body = json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        route = urlparse(self.path).path
        if route == "/api/status":
            self.send_json(200, {
                "name": "Mpro1", "trained": model is not None,
                "device": DEVICE, "info": model_info
            })
            return
        if route == "/":
            target = ROOT / "web" / "index.html"
        else:
            target = (ROOT / "web" / route.lstrip("/")).resolve()
            if ROOT / "web" not in target.parents:
                self.send_error(403)
                return
        if not target.is_file():
            self.send_error(404)
            return
        content = target.read_bytes()
        content_type = "text/html; charset=utf-8" if target.suffix == ".html" else "text/css; charset=utf-8" if target.suffix == ".css" else "text/javascript; charset=utf-8"
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)

    def do_POST(self):
        if urlparse(self.path).path != "/api/chat":
            self.send_error(404)
            return
        if int(self.headers.get("Content-Length", "0")) > 12000:
            self.send_json(413, {"error": "Message is too long."})
            return
        try:
            payload = json.loads(self.rfile.read(int(self.headers.get("Content-Length", "0"))))
            prompt = str(payload.get("message", ""))[:4000]
            if not prompt.strip():
                return self.send_json(400, {"error": "Type a message first."})
            self.send_json(200, {"reply": reply(prompt)})
        except Exception as exc:
            self.send_json(500, {"error": str(exc)})

    def log_message(self, fmt, *args):
        print("[Mpro1]", fmt % args)


if __name__ == "__main__":
    load_model()
    print(f"Mpro1 running locally at http://127.0.0.1:7860 · device={DEVICE} · trained={model is not None}")
    ThreadingHTTPServer(("127.0.0.1", 7860), Handler).serve_forever()
