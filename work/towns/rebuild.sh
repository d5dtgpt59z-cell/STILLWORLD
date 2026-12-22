#!/bin/zsh
set -eu
cd "${0:A:h}/../../outputs/STILLWORLD-First-Light"
node build.cjs ../../work/towns/next.html > ../../work/towns/build.log
mv ../../work/towns/next.html ../../work/towns/candidate.html
cat ../../work/towns/build.log
