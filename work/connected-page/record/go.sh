#!/bin/zsh
set -eu
cd "${0:A:h}"
export TMPDIR="$PWD" PYTHONPATH="$PWD/../../compact/qa/py:$PWD/../../../outputs/STILLWORLD-First-Light/tests" PYTHONDONTWRITEBYTECODE=1
exec "$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3" -uB capture.py "$@"
