set -e
w=$PWD
for f in $(cd backup/source;find . -name '*.js');do node --check staging/STILLWORLD-Compact/$f;done
mkdir -p qa/final
function verify_game(){
 label=$1; shift
 zsh ../compact/qa/check.sh "$@" --html "$w/candidate.html" --out "$w/qa/final/$label" >qa/final/$label.log 2>&1 || tail -c 600 qa/final/$label.log
}
verify_game direct tests/quest-campaign.py --skip-films --clip-display &
verify_game alternate tests/charts.py --skip-films --alternate --clip-display &
verify_game personal tests/personal.py --skip-films --clip-display &
verify_game other tests/personal.py --alternate --reduced --clip-display &
verify_game depths tests/depths.py &
python3 pack.py >qa/final/pack.log &
wait
