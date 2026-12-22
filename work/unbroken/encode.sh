set -eu
cd "$(dirname "$0")"
zsh render.sh frames
ffmpeg -loglevel error -y -framerate 30 -i frames/%04d.jpg -i score/mix.wav -vf 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p' -c:v libx264 -threads 6 -crf 16 -preset fast -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart ../../outputs/STILLWORLD-First-Flight.mp4
ffmpeg -loglevel error -y -i ../../outputs/STILLWORLD-First-Flight.mp4 -vf scale=1440:810 -c:v libx264 -threads 6 -crf 20 -preset fast -c:a aac -b:a 160k -movflags +faststart first-flight.mp4
ls -lh *.mp4 ../../outputs/STILLWORLD-First-Flight.mp4
