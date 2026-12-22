#!/bin/bash
set -e
d=../../work/enemy/mine
node $d/sample.cjs $1
ffmpeg -v error -y -i $d/$1-samples.png -vf scale=1476:-1 $d/$1-preview.png
