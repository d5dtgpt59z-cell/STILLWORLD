for t in "$@"; do
printf '%s\n' glare refract curtain march coals shift shriek |sed -e "s/^/file '/" -e "s/$/${t}.png'/" > test.txt
ffmpeg -v error -y -f concat -safe 0 -i test.txt -vf 'crop=960:295:0:89,scale=660:-1,tile=2x4' -frames:v 1 tile${t}.png
done
