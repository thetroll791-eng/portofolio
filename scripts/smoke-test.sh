#!/usr/bin/env bash
# Smoke test hasil build produksi: halaman utama + API kontak.
set -u
cd "$(dirname "$0")/.."
PORT=3100
npx next start -p "$PORT" >/tmp/ad4m-start.log 2>&1 &
SERVER_PID=$!
trap 'kill $SERVER_PID 2>/dev/null; pkill -P $SERVER_PID 2>/dev/null' EXIT

for _ in $(seq 1 30); do
  sleep 1
  curl -sf -o /dev/null "http://127.0.0.1:$PORT/" && break
done

echo "== GET / =="
curl -s -o /tmp/ad4m-home.html -w "status=%{http_code} bytes=%{size_download}\n" "http://127.0.0.1:$PORT/"
grep -o "<title>[^<]*</title>" /tmp/ad4m-home.html | head -1
grep -c 'id="music"\|id="about"\|id="skills"\|id="projects"\|id="contact"' /tmp/ad4m-home.html | xargs echo "section anchors found:"
grep -o 'rel="icon"[^>]*' /tmp/ad4m-home.html | head -2

echo "== GET /favicon.ico, /manifest.json, /icon-192.png =="
for p in /favicon.ico /manifest.json /icon-192.png /ad4m-spidey.jpg; do
  curl -s -o /dev/null -w "$p status=%{http_code} type=%{content_type}\n" "http://127.0.0.1:$PORT$p"
done

echo "== POST /api/contact (valid) =="
curl -s -w "\nstatus=%{http_code}\n" -X POST "http://127.0.0.1:$PORT/api/contact" \
  -H "Content-Type: application/json" \
  -d '{"name":"Uji Coba","email":"tes@example.com","message":"Pesan uji dari smoke test deploy."}'

echo "== POST /api/contact (invalid) =="
curl -s -w "\nstatus=%{http_code}\n" -X POST "http://127.0.0.1:$PORT/api/contact" \
  -H "Content-Type: application/json" \
  -d '{"name":"A","email":"bukan-email","message":"pendek"}'

echo "== server log =="
tail -5 /tmp/ad4m-start.log
