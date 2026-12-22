set -e
cd "$(dirname "$0")"
s=../../outputs/STILLWORLD-First-Light
kit=staging/STILLWORLD-Compact
for f in local-survey.js machines.js childhood.js game.js combat/battle.js combat/hud.js combat/growth.js world/travel.js world/deck.js world/depths.js grove/scene.js sequel/view.js;do node --check "$s/$f"; cp "$s/$f" "$kit/$f";done
node "$kit/build.cjs" candidate.html
