#!/bin/bash
# From the repository root, Node >=22.
set -eu
g=preview/master-002/golden
n=0
for f in "$g"/{society019,world019,creatures019,creatureart019}/*.js "$g"/*019/*.mjs "$g"/{entry256,runtime020,life255,camera255,night256}.js tools/020/*.mjs; do
  node --check "$f"
  n=$((n+1))
done
echo "Parsed $n modules"
node --test "$g"/society019/tests.js "$g"/creatures019/tests.js tools/016/*.mjs
node "$g"/world019/tests.mjs
node "$g"/creatureart019/tests.mjs
for f in tools/014/check-*.mjs tools/018/*.mjs tools/test-*.mjs;do node "$f";done
for mod in society019 creatures019; do
  node "$g/$mod/benchmark.js"
  node "$g/$mod/simulate30days.mjs"
done
node --expose-gc tools/020/runtime.mjs
