set -e
cd "$(dirname "$0")"
s=../../outputs/STILLWORLD-First-Light
kit=staging/STILLWORLD-Compact
for f in game.js world/travel.js;do node --check "$s/$f"; cp "$s/$f" "$kit/$f";done
node "$kit/build.cjs" candidate.html
