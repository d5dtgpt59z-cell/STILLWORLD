set -eu
cd "${0:A:h}/../../outputs/STILLWORLD-First-Light"
node build.cjs ../../work/deep/candidate.html > ../../work/deep/build.log
node compact/portable.cjs ../../work/deep/candidate.html
node copper/preview.cjs
node dungeons/preview.cjs
cd ../..
hash=$(sed -n '2p' work/deep/build.log)
sed "s/33c26354b17505584dd7f86348ebdf0aa1995938981d5367086d10f8820a6473/$hash/" work/films/pack.py >work/deep/pack.py
python3 work/deep/pack.py
