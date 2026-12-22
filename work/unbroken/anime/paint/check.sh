set -e
sed '/^let seed=/,$d' motion.js >/dev/null
zsh ../../../compact/qa/check.sh "$PWD/movie.py" check
ffmpeg -v error -y -i check/%03d.jpg -vf 'scale=340:170,tile=3x4' -frames:v 1 -q:v 2 contact.jpg
