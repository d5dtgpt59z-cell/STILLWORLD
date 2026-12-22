set -e
zsh ../../compact/qa/check.sh "$PWD/render.py" qa
ffmpeg -v error -y -i qa/%04d.jpg -vf 'scale=350:198,tile=3x4' -frames:v 1 -q:v 2 qa/grid.jpg
