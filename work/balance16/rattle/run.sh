d=../../work/balance16/rattle
for f in tests/*.cjs;do
 if node -r "$PWD/$d/hook.cjs" "$f" >"$d/${f#tests/}.log" 2>&1;then echo "$f ok";else
  echo "$f failed";head -15 "$d/${f#tests/}.log"|tail -12|head -9
 fi
done
