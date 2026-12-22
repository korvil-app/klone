#!/usr/bin/env bash
# K-MOTOR próprio — iniciar no Linux/Mac (precisa só do Node 22+)
set -e
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Node não encontrado. Instale em https://nodejs.org e rode de novo."
  exit 1
fi
echo "Node $(node --version) — ligando o K-MOTOR em http://localhost:4317"
echo "Abra o K-LONE: https://korvil-app.github.io/klone/"
exec node servidor.mjs
