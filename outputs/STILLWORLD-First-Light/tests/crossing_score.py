"""Render the five later cues and the break into silence, followed by Pip.

python3 tests/crossing_score.py --out ../review/score --browsers chromium webkit firefox --wav
"""
import sys

sys.dont_write_bytecode = True
from voyage_score import main

LOOPS = {
    'quay': 20 * 12 * .210,
    'city': 16 * 12 * .290,
    'spire': 24 * 14 * .169,
    'home': 16 * 12 * .257,
    'lost': 12 * 12 * .358,
}

if __name__ == '__main__':
    main(LOOPS, [*LOOPS, 'end'], description=__doc__)
