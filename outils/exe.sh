#!/bin/sh
# Fabrique Plateau3D.exe : sh exe.sh <dossier du site> <sortie.exe>
set -e; D=$(cd "$(dirname "$0")" && pwd); S=$(cd "$1" && pwd); rm -f "$D/exe/appli.zip"
(cd "$S" && zip -qr9 "$D/exe/appli.zip" . -x 'outils/*' -x '.nojekyll')
cd "$D/exe"; go run github.com/tc-hib/go-winres@v0.3.3 make --arch amd64
GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags "-H windowsgui -s -w" -o "$2" .
