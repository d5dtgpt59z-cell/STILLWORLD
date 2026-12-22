#!/bin/zsh
set -eu
cd "${0:A:h}"
exec "$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3" -B quality.py "$@"
