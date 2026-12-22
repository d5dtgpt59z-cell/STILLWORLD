set -eu
ffmpeg -loglevel error -y -i ../../outputs/STILLWORLD-First-Flight.mp4 -vf 'scale=1280:720:flags=lanczos,hqdn3d=1.6:1.5:3:3' -c:v libx264 -threads 6 -preset fast -crf 21 -maxrate 4300k -bufsize 5100k -g 45 -c:a aac -b:a 160k -movflags +faststart first-flight.mp4
python3 site.py
mkdir -p preview
cp -R ../tides/public preview/stillworld
cp -R web/stillworld/ preview/stillworld/
zsh ../compact/qa/check.sh "$PWD/preview.py" local
