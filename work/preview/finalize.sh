#!/bin/zsh
set -eu
html=outputs/STILLWORLD-The-Bell-Keeper.html
shasum "$html"
python3 -u work/preview/record.py
ffmpeg -hide_banner -loglevel error -r 60 -i work/preview/native.264 -f s16le -ar 48000 -ac 2 -i work/preview/native.pcm -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 224k -af "volume=1.25dB,afade=t=out:st=19.48:d=0.72" -t 20.2 -movflags +faststart -metadata title="STILLWORLD · The Bell Keeper" -y work/forge/preview.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,pix_fmt,r_frame_rate,sample_rate,channels,duration,nb_frames,start_time:format=size,duration -of json work/forge/preview.mp4
ffmpeg -hide_banner -loglevel error -xerror -i work/forge/preview.mp4 -f null -
ffmpeg -y -hide_banner -loglevel error -ss 10.86 -i work/forge/preview.mp4 -frames:v 1 work/preview/example.png
ffmpeg -y -hide_banner -loglevel error -ss 6.5 -t 6 -i work/forge/preview.mp4 -ac 1 -ar 16000 work/preview/listen.wav
shasum "$html"
