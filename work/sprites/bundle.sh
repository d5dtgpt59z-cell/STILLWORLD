set -eu
cd "${0:A:h}/../../outputs/STILLWORLD-First-Light"
node build.cjs ../../work/sprites/candidate.html > ../../work/sprites/build.log
node compact/portable.cjs ../../work/sprites/candidate.html
node copper/preview.cjs
node dungeons/preview.cjs
cd ../..
hash=$(sed -n '2p' work/sprites/build.log)
sed "s/33c26354b17505584dd7f86348ebdf0aa1995938981d5367086d10f8820a6473/$hash/" work/films/pack.py >work/sprites/pack.py
python3 work/sprites/pack.py
