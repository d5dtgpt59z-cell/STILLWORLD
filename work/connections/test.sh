set -e
w=$PWD
file=$1; label=$2; shift 2
zsh ../compact/qa/check.sh "$file" --html "$w/candidate.html" --out "$w/qa/$label" "$@" > "qa/$label.log" 2>&1 || { tail -20 "qa/$label.log"|cut -c1-240;exit 1; }
tail -1 "qa/$label.log"|cut -c1-240
