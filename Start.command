#!/bin/zsh
cd "${0:A:h}"
if curl -fsS http://127.0.0.1:8764/ 2>/dev/null | grep -q '<title>Home · Aalto Healthtech</title>'; then
  open http://127.0.0.1:8764/
else
  exec python3 server.py --open
fi
