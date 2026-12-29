#!/bin/zsh
# Sends the current commit to dock and runs the gate there. Usage: scripts/dock.sh check|apk
# Run it under the shared dock lock, in the background:
#   lockf -t 7200 /tmp/sb-dock-gate.lock scripts/dock.sh apk
# Nothing is installed or built on the Mac: it only ships a git bundle and reads the log.
set -u
cd "$(dirname "$0")/.."
mode=${1:-check}
head=$(git rev-parse --short HEAD)
tmp=$(mktemp -d); trap '/bin/rm -rf "$tmp"' EXIT
git bundle create -q "$tmp/pp.bundle" HEAD || exit 1
ssh -o BatchMode=yes dock 'if not exist D:\a mkdir D:\a' || exit 1
gtimeout 120 scp -q -o BatchMode=yes "$tmp/pp.bundle" 'dock:D:/a/pp.bundle' || exit 1
sed -e "s/__MODE__/$mode/" -e "s/__COMMIT__/$head/" scripts/dock-gate.ps1 > "$tmp/gate.ps1"
gtimeout 20 scp -q -o BatchMode=yes "$tmp/gate.ps1" 'dock:D:/a/pp-gate.ps1' || exit 1
gtimeout 7000 ssh -o BatchMode=yes dock 'powershell -NoProfile -ExecutionPolicy Bypass -File D:\a\pp-gate.ps1' 2>&1 | command grep -v -e CLIXML -e '<Objs' | tail -45
