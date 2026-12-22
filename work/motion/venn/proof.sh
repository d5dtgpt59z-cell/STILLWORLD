NODE_PATH=../../work/node_modules node animation/build.cjs venn --proof=../../work/motion/venn && cd ../../work/motion/venn
for name in "$@";do ffmpeg -loglevel error -y -i venn-$name.png -vf scale=870:-1 $name.png;done
