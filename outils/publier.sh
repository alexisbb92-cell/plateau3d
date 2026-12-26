#!/bin/sh
# Remplace le site par une nouvelle version, sans toucher au .exe : sh publier.sh <dossier construit par build.py>
# Le .exe se met à jour tout seul depuis le site ; il n'est à refaire (exe.sh) que si outils/exe change.
set -e; S=$(cd "$1" && pwd); cd "$(dirname "$0")/.."
find . -mindepth 1 -maxdepth 1 ! -name .git ! -name .gitignore ! -name .nojekyll ! -name README.md ! -name outils ! -name telecharger -exec rm -rf {} +
cp -r "$S"/. .
