#!/usr/bin/env bash
# Prova que o CDP alcanca o WebView de um app aberto no aparelho.
# Uso: bash tools/testar-cdp.sh
set -u

PORT=9222

command -v adb >/dev/null 2>&1 || { echo "adb nao encontrado no PATH."; exit 1; }

dev=$(adb devices | tail -n +2 | grep -w device | head -1)
if [ -z "$dev" ]; then
  echo "Nenhum aparelho autorizado. Rode antes: bash tools/checar-aparelho.sh"
  exit 2
fi

sock=$(adb shell cat /proc/net/unix 2>/dev/null \
  | grep -o '\(webview\|chrome\)_devtools_remote[_0-9]*' \
  | sort -u | head -1 | tr -d '\r')

if [ -z "$sock" ]; then
  echo "Nenhum WebView depuravel aberto."
  echo "Abra o app (ou o Chrome) no celular e rode de novo."
  exit 3
fi
echo "socket: $sock"

adb forward --remove tcp:$PORT >/dev/null 2>&1
adb forward tcp:$PORT localabstract:$sock >/dev/null || { echo "falha no adb forward"; exit 4; }

version=$(curl -s --max-time 5 "http://127.0.0.1:$PORT/json/version")
if [ -z "$version" ]; then
  echo "CDP nao respondeu na porta $PORT."
  exit 5
fi

echo "ok: $(echo "$version" | tr -d '\n' | cut -c1-140)"
echo
echo "--- alvos abertos ---"
curl -s --max-time 5 "http://127.0.0.1:$PORT/json" \
  | grep -o '"\(type\|title\|url\)": *"[^"]*"' \
  | head -12
