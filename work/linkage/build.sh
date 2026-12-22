set -e
cd "$(dirname "$0")"
s=../../outputs/STILLWORLD-First-Light
kit=staging/STILLWORLD-Compact
for f in machines.js;do node --check "$s/$f"; cp "$s/$f" "$kit/$f";done
node "$kit/build.cjs" candidate.html
