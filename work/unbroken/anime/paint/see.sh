set -e
zsh ../../../compact/qa/check.sh "$PWD/capture.py"
ffmpeg -v error -y -i render.png -vf scale=1000:500 proof.png
