set -e
cd "$(dirname "$0")"
for MODE in hosted offline; do
 export MODE
 for device in iphone ipad desktopIpad; do
 echo "Checking $MODE direct playback $device"
 node split-test.cjs phone-test.js "$device"
 done
 for device in mac touchPC; do
 echo "Checking $MODE standard playback $device"
 node split-test.cjs startup.js "$device"
 done
 for device in iphone ipad desktopIpad mac touchPC; do
 echo "Checking $MODE island openings and replay $device"
 node split-test.cjs island-test.js "$device"
 done
 for test in qa7.js faces-test.js phase6-test.js phase5-test.js story-test.js audio-test.js '' learning-test.js camera-test.js felt-test.js toy-test.js stress.js; do
 echo "Checking $MODE ${test:-models}"
 node split-test.cjs $test
 done
done
echo 'ALL PASSED'
