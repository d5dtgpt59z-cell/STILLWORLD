set -e
for f in voyage/views.js crossing/view.js returns/view.js sequel/{early,late,finale,morning}.js;do
 node --check ../../../outputs/STILLWORLD-First-Light/$f
 cp ../../../outputs/STILLWORLD-First-Light/$f fixture/STILLWORLD-Compact/$f
done
zsh ../../compact/qa/check.sh "$PWD/quay_check.py" --html "$PWD/fixture/STILLWORLD-Compact/index.html" --out "$PWD/qa/quay" --skip-films >qa/quay.log 2>&1
