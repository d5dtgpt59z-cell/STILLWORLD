#!/bin/zsh
cd "${0:A:h}/../.."
if curl -sfI http://127.0.0.1:18761/STILLWORLD | grep -qi 'X-Edition'; then
 echo "STILLWORLD is already running in NodeTerm."
 exit
fi
echo "STILLWORLD  ·  http://127.0.0.1:18761/STILLWORLD"
exec python3 work/towns/preview.py
