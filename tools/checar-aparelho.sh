#!/usr/bin/env bash
# Checa se o celular esta pronto para a verificacao visual (Fase 2.1 em diante).
# Uso: bash tools/checar-aparelho.sh
set -u

echo "== adb =="
if ! command -v adb >/dev/null 2>&1; then
  echo "adb nao encontrado no PATH. Reinicie o terminal depois de instalar o SDK."
  exit 1
fi
adb version | head -2

echo
echo "== aparelhos =="
lista=$(adb devices | tail -n +2 | grep -v '^[[:space:]]*$')
if [ -z "$lista" ]; then
  echo "Nenhum aparelho conectado."
  echo "- Ative as Opcoes do desenvolvedor (toque 7x em 'Numero da versao')."
  echo "- Ative 'Depuracao USB'."
  echo "- Ao plugar, escolha 'Transferencia de arquivos' e aceite 'Permitir depuracao USB'."
  exit 2
fi
echo "$lista"

if echo "$lista" | grep -q unauthorized; then
  echo
  echo "Aparelho nao autorizado. Aceite o dialogo no celular e marque 'Sempre permitir'."
  exit 3
fi

echo
echo "== dados do aparelho =="
echo "modelo:    $(adb shell getprop ro.product.model | tr -d '\r')"
echo "android:   $(adb shell getprop ro.build.version.release | tr -d '\r')"
echo "tela:      $(adb shell wm size | tr -d '\r')"
echo "densidade: $(adb shell wm density | tr -d '\r')"

echo
echo "== teste de print =="
tmp="${TEMP:-/tmp}/checar-aparelho.png"
if adb exec-out screencap -p > "$tmp" 2>/dev/null; then
  caminho=$(cygpath -w "$tmp" 2>/dev/null || echo "$tmp")
  echo "print salvo em: $caminho ($(du -h "$tmp" | cut -f1))"
else
  echo "falhou ao tirar print"
fi
