set -eu
cd "$(dirname "$0")"
mkdir -p castframes
zsh render.sh castframes
ffmpeg -loglevel error -y -framerate 30 -i castframes/%04d.jpg -i score/new.wav -vf 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p' -c:v libx264 -threads 6 -crf 16 -preset fast -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart ../../outputs/STILLWORLD-First-Flight-Cast-Final.mp4
ffmpeg -loglevel error -y -i ../../outputs/STILLWORLD-First-Flight-Cast-Final.mp4 -vf 'scale=1600:900:flags=lanczos,hqdn3d=1.6:1.5:3:3' -c:v libx264 -threads 6 -preset fast -crf 19 -maxrate 6400k -bufsize 7200k -g 45 -c:a aac -b:a 160k -movflags +faststart cast-flight-final.mp4
