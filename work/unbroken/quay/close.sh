zsh ../../compact/qa/check.sh "$PWD/close.py" qa
ffmpeg -v error -y -i qa/%04d.jpg -vf 'crop=710:890:531:138,scale=404:-2,tile=2x1' -frames:v 1 -q:v 2 qa/heads.jpg
