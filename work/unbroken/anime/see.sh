set -e
node draw.cjs
zsh ../../compact/qa/check.sh "$PWD/proof.py"
ffmpeg -v error -y -i Harbor.png -vf scale=960:540 proof.png
