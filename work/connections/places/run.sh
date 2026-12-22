set -e
zsh ../../compact/qa/check.sh "$PWD/survey.py" "$@"
python3 contact.py "$1" img "${@:2}"
python3 contact.py "$1" entry "${@:2}"
