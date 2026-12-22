#!/bin/zsh
set -eu
cd "${0:A:h}"
export TMPDIR=$PWD/tmp PYTHONPATH=$PWD/py PYTHONDONTWRITEBYTECODE=1
cd ../../../outputs/STILLWORLD-First-Light
exec "$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3" -B "$@"
