"""Train Mpro1 from local plain-text files. No pretrained model or API is used."""
import argparse
import json
import math
import random
from pathlib import Path

import torch

from mpro1.model import Mpro1


def read_corpus(folder: Path) -> bytes:
    files = sorted(folder.rglob("*.txt"))
    if not files:
        raise SystemExit(f"No .txt training files found in {folder}. Add text files first.")
    chunks = []
    for path in files:
        text = path.read_text(encoding="utf-8", errors="ignore").strip()
        if text:
            chunks.append(text)
    if not chunks:
        raise SystemExit("Training files were empty.")
    return "\n\n".join(chunks).encode("utf-8")


def main():
    parser = argparse.ArgumentParser(description="Train Mpro1 from random initialization.")
    parser.add_argument("--data", default="data", help="Folder containing .txt training files")
    parser.add_argument("--steps", type=int, default=3000)
    parser.add_argument("--batch-size", type=int, default=16)
    parser.add_argument("--context", type=int, default=256)
    parser.add_argument("--width", type=int, default=128)
    parser.add_argument("--layers", type=int, default=4)
    parser.add_argument("--heads", type=int, default=4)
    parser.add_argument("--lr", type=float, default=3e-4)
    parser.add_argument("--device", default="auto", choices=["auto", "cpu", "cuda", "mps"])
    parser.add_argument("--save-every", type=int, default=500)
    args = parser.parse_args()

    random.seed(42)
    torch.manual_seed(42)
    if args.device == "auto":
        device = "cuda" if torch.cuda.is_available() else ("mps" if hasattr(torch.backends, "mps") and torch.backends.mps.is_available() else "cpu")
    else:
        device = args.device
    print(f"Training Mpro1 from random weights on {device}.")
    raw = read_corpus(Path(args.data))
    data = torch.tensor(list(raw), dtype=torch.long)
    if len(data) < args.context + 2:
        raise SystemExit(f"Need at least {args.context + 2} bytes of text; found {len(data)}.")
    split = max(args.context + 1, int(len(data) * 0.95))
    train_data = data[:split]
    val_data = data[split:] if len(data) - split > args.context + 1 else train_data
    model = Mpro1(width=args.width, layers=args.layers, heads=args.heads, context=args.context).to(device)
    optimizer = torch.optim.AdamW(model.parameters(), lr=args.lr, weight_decay=0.1)
    output = Path("checkpoints")
    output.mkdir(exist_ok=True)

    def batch(source):
        max_start = len(source) - args.context - 1
        starts = torch.randint(0, max_start + 1, (args.batch_size,))
        x = torch.stack([source[i:i + args.context] for i in starts]).to(device)
        y = torch.stack([source[i + 1:i + args.context + 1] for i in starts]).to(device)
        return x, y

    for step in range(1, args.steps + 1):
        model.train()
        x, y = batch(train_data)
        _, loss = model(x, y)
        optimizer.zero_grad(set_to_none=True)
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        optimizer.step()
        if step == 1 or step % 50 == 0:
            print(f"step {step:>6}/{args.steps} | loss {loss.item():.4f}")
        if step % args.save_every == 0 or step == args.steps:
            model.eval()
            with torch.no_grad():
                vx, vy = batch(val_data)
                _, val_loss = model(vx, vy)
            payload = {
                "model": model.state_dict(),
                "config": model.config,
                "step": step,
                "train_loss": float(loss.item()),
                "val_loss": float(val_loss.item()),
            }
            torch.save(payload, output / "mpro1.pt")
            (output / "training_status.json").write_text(json.dumps({
                "step": step, "steps": args.steps, "train_loss": float(loss.item()),
                "val_loss": float(val_loss.item()), "device": device
            }, indent=2))
            print(f"Saved checkpoint · validation loss {val_loss.item():.4f}")

    print("Training complete. Start the chat app with: python app.py")


if __name__ == "__main__":
    main()
