#!/usr/bin/env bash
# Usage: tools/embed-fonts.sh <template.html> <output.html>
# Replaces {{SANS_REGULAR}} {{SANS_MEDIUM}} {{SANS_BOLD}} {{SERIF_BOLD}} with base64 Thmanyah woff2 fonts.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
tpl="$1"; out="$2"; fonts="$root/assets/fonts"
cp "$tpl" "$out"
tmp="$(mktemp)"
for pair in "SANS_REGULAR:thmanyahsans-Regular" "SANS_MEDIUM:thmanyahsans-Medium" "SANS_BOLD:thmanyahsans-Bold" "SERIF_BOLD:thmanyahserifdisplay-Bold"; do
  key="${pair%%:*}"; name="${pair##*:}"
  base64 -w0 "$fonts/$name.woff2" > "$tmp"
  python -c "import sys;p=sys.argv[1];s=open(p,encoding='utf-8').read();s=s.replace('{{'+sys.argv[2]+'}}',open(sys.argv[3]).read());open(p,'w',encoding='utf-8').write(s)" "$out" "$key" "$tmp"
done
rm -f "$tmp"
echo "built $out"
