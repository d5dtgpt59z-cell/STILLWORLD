set -e
zsh ../../compact/qa/check.sh "$PWD/export.py"
ffmpeg -loglevel error -y -i ../../../outputs/STILLWORLD-Townsfolk.png -vf scale=900:600 qa/faces.png
