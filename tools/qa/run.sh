set -e
cd "$(dirname "$0")"
for MODE in hosted offline; do
 export MODE
 for test in phone-test.js qa7.js faces-test.js startup.js phase6-test.js phase5-test.js story-test.js audio-test.js '' learning-test.js camera-test.js felt-test.js toy-test.js stress.js; do
 echo "Checking $MODE ${test:-models}"
 node split-test.cjs $test
 done
done
echo 'ALL PASSED'
