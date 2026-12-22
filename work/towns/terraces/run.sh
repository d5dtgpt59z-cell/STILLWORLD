set -eu
cat work/towns/terraces/start work/towns/terraces/sky work/towns/terraces/pilgrim work/towns/terraces/end > outputs/STILLWORLD-First-Light/neighborhoods/terraces.js
node work/towns/terraces/render.cjs "$@"
