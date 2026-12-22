set -e
zsh releasetest.sh "$PWD/districts.py" towns --shots &
zsh releasetest.sh tests/towns.py walking && zsh releasetest.sh tests/town-links.py live --shots && zsh releasetest.sh "$PWD/staging_check.py" cast --skip-films && zsh releasetest.sh "$PWD/actors/end.py" breakfast --skip-films
wait
