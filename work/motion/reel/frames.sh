#!/bin/bash
set -e
name=$1; size=$2; cols=$3; rows=$4; shift 4
pattern=$(printf 'eq(n,%s)+' "$@")
ffmpeg -y -v error -i "${IN:-preview.mkv}" -vf "select='${pattern%+}',${size}tile=${cols}x${rows}" -frames:v 1 "../$name.png"
