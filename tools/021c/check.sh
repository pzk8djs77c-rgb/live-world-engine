#!/bin/bash
# Serve this checkout at BASE and supply CHROME and Playwright for browser checks.
set -u
failed=0;number=0
for test in tools/020/runtime.mjs tools/021c/*.mjs tools/021b/{garrison,camera,lair,range}.mjs preview/master-002/golden/{society019,creatures019}/simulate30days.mjs tools/{014,016,018}/*.mjs tools/test-*.mjs tools/021c/{chart,visits,spatial,quality}.cjs;do
 ((number+=1))
 if (( number<${FROM:-1} ));then continue;fi
 echo "-- $number $test"
 if node --expose-gc "$test";then echo "PASS $test";else echo "FAIL $test";failed=1;fi
done
exit "$failed"
