#!/bin/zsh
set -u
cd "${0:A:h}/../.."
root=$PWD
function check_overland_release() {
    local phase=$1
    shift
    if zsh work/overland/run.sh "$phase" "$@" >work/overland/"$phase".tail 2>&1; then
        echo "PASS $phase"
    else
        echo "FAIL $phase"
        tail -c 420 work/overland/"$phase".tail
    fi
}
function long_overland_checks() {
    check_overland_release main tests/campaign.py --clip-display --skip-films
    check_overland_release towns tests/towns.py --no-shots
    check_overland_release links tests/town-links.py
}
function long_expanded_checks() {
    check_overland_release extended tests/charts.py --alternate --clip-display --skip-films
}
function browser_overland_checks() {
    check_overland_release introtest tests/homecoming.py
    check_overland_release migrated tests/compact-browser.py --previous ../../work/overland/town-build/STILLWORLD-First-Light.html --shots
    check_overland_release compatibility tests/compact-browser.py --quick --browsers webkit firefox
}
long_overland_checks &
p1=$!
long_expanded_checks &
p2=$!
browser_overland_checks &
p3=$!
wait "$p1" "$p2" "$p3"
