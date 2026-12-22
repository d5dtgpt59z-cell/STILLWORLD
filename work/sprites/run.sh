#!/bin/zsh
set -eu
cd "${0:A:h}/../.."
name=$1
shift
dest=work/sprites/$name
mkdir -p "$dest"
zsh work/compact/qa/check.sh "$@" --html ../../work/sprites/candidate.html --out ../../"$dest" > "$dest".log 2>&1 || { tail -c 1230 "$dest".log; exit 1; }
tail -c 360 "$dest".log
