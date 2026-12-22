set -e
cd "$(dirname "$0")"
python3 edit.py
kit=staging/STILLWORLD-Compact
node --check "$kit/world/survey.js"
node --check "$kit/local-survey.js"
node "$kit/build.cjs" candidate.html
