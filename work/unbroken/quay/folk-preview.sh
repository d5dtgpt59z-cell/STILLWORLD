set -eu
cd "$(dirname "$0")"
zsh ../../compact/qa/check.sh "$PWD/render.py" frames
ffmpeg -v error -y -framerate 30 -i frames/%04d.jpg -ss 12 -t 10 -i ../score/new.wav -af 'afade=t=in:d=0.24,afade=t=out:st=9.5:d=0.5' -vf 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p' -c:v libx264 -crf 16 -preset fast -threads 6 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart ../../../outputs/STILLWORLD-Townsfolk-Walk.mp4
