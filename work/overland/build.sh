#!/bin/zsh
set -eu
cd "${0:A:h}/../../outputs/STILLWORLD-First-Light"
for f in world/*.js ridge/{story,art}.js game.js scenes.js towns.js writing.js journey.js combat/{growth,battle}.js theater/road.js; do node --check "$f"; done
node build.cjs ../../work/overland/stage.html > ../../work/overland/build.log
mv ../../work/overland/stage.html ../../work/overland/candidate.html
cat ../../work/overland/build.log
