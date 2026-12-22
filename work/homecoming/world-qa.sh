python3 -m http.server 37243 --bind 127.0.0.1 > /dev/null 2>&1 &
pid=$!
trap 'kill $pid' EXIT
sleep .5
zsh ../../work/compact/qa/check.sh ../../work/homecoming/world-qa.py --html index.html --shots --out ../../work/homecoming/qa/world-fixture > ../../work/homecoming/qa/world-fixture-isolated.log 2>&1; tail -9 ../../work/homecoming/qa/world-fixture-isolated.log
