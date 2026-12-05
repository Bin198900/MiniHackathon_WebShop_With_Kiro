"""Quick smoke test for Part 2 endpoints. Run with: uv run python backend/tests/check_part2.py"""
import json
import sys
import threading
import time
import urllib.error
import urllib.request
from pathlib import Path

# Ensure repo root is on sys.path so "backend.app.main" resolves
ROOT = Path(__file__).parent.parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

import uvicorn


def run_server():
    uvicorn.run("backend.app.main:app", port=8000, log_level="error")


t = threading.Thread(target=run_server, daemon=True)
t.start()
time.sleep(3)

BASE = "http://localhost:8000"


def get(path, label):
    try:
        resp = urllib.request.urlopen(BASE + path, timeout=5)
        data = json.loads(resp.read())
        print(f"[200] {label}")
        return data
    except urllib.error.HTTPError as e:
        print(f"[{e.code}] {label}")
        return None
    except Exception as e:
        print(f"[ERR] {label}: {e}")
        return None


# 1. /api/meta
meta = get("/api/meta", "GET /api/meta")
if meta:
    slugs = [c["slug"] for c in meta["categories"]]
    codes = [g["code"] for g in meta["grades"]]
    print(f"     categories={slugs}")
    print(f"     grades={codes}")

# 2. /api/products (list)
products = get("/api/products", "GET /api/products")
if products:
    first = products[0]
    print(f"     count={len(products)}")
    print(f"     first: id={first['id']} imageUrl={first['imageUrl']}")

# 3. /api/products/d04
p = get("/api/products/d04", "GET /api/products/d04")
if p:
    print(f"     id={p['id']} name={p['name']} battery={p['battery']} stock={p['stock']}")

# 4. 404
get("/api/products/does-not-exist", "GET /api/products/does-not-exist  (expect 404)")

# 5. Image URL reachable
if products:
    img_url = products[0]["imageUrl"]
    try:
        r = urllib.request.urlopen(img_url, timeout=5)
        ctype = r.headers["Content-Type"]
        print(f"[200] Image URL reachable")
        print(f"     url={img_url}")
        print(f"     Content-Type={ctype}")
    except Exception as e:
        print(f"[ERR] Image URL {img_url}: {e}")
