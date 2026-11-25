#!/usr/bin/env bash
# Usage: tools/new-project.sh my-video
set -e
cd "$(dirname "$0")/.."
[ -n "$1" ] || { echo "name needed"; exit 1; }
[ -e "projects/$1" ] && { echo "exists"; exit 1; }
cp -r projects/_template "projects/$1"
sed -i "s/NAME/$1/g" "projects/$1/project.json"
echo "created projects/$1"
