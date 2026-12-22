#!/bin/zsh
# Run from project root. Supply an absolute candidate file and a fresh label.
set -eu
cd "${0:A:h}"
html=$1
label=$2
out=$PWD/output/playwright/$label
mkdir -p "$out"
if [[ ! -f "$html" ]] || [[ -f "$out/suite.log" ]]; then exit 2; fi
echo "$html" > "$out/suite.log"
function run_compact_check() {
    local phase=$1
    shift
    mkdir -p "$out/$phase"
    if zsh ./check.sh "$@" --out "$out/$phase" --html "$html" > "$out/$phase.log" 2>&1; then
      echo "PASS $phase" | tee -a "$out/suite.log"
    else
      echo "FAIL $phase" | tee -a "$out/suite.log"
      tail -12 "$out/$phase.log"
    fi
}
run_compact_check chromium tests/compact-browser.py --shots --previous ../../work/dungeons/STILLWORLD-First-Light.html &
jobs1=$!
run_compact_check expanded tests/charts.py --skip-films --alternate --clip-display &
jobs2=$!
run_compact_check quick tests/compact-browser.py --quick --browsers webkit firefox
run_compact_check live "$PWD/live.py" --shots
wait "$jobs1" "$jobs2"
echo "Done" | tee -a "$out/suite.log"
