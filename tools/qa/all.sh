#!/bin/bash
# Everything, before anything is sent out. Every game is PLAYED, in the main game and in the other one: the journeys through the story only let each game be won, and do not play it.
#   (cd game && python3 -m http.server 8765 &) ; tools/qa/all.sh DIR            (DIR: where the logs and pictures go; about half an hour)
# public.js wants the unzipped public zip upon port 8766. At the end it prints whatever is not as it should be, or ALL WELL.
cd "$(dirname "$0")/../.." || exit 1; O=$1; [ -n "$O" ] || { echo "where?"; exit 1; }; mkdir -p "$O"/{loose,st,dr,to,sy}; rm -f "$O"/*.log; export NODE_PATH=$(npm root -g); N="--require ./tools/qa/on_nacht.js"
run() { name=$1; shift; while [ "$(jobs -rp | wc -l)" -ge "${AT:-3}" ]; do sleep .5; done; ( "$@" > "$O/$name.log" 2>&1; echo "exit $?" >> "$O/$name.log" ) & sleep 1; }
# a name used before it is made: the game stops dead, and no reader ever sees it
run names_twice npx -y eslint@8 --no-eslintrc --env browser,es2022 --parser-options=ecmaVersion:2022 --rule '{"no-use-before-define":["error",{"functions":false,"classes":false,"variables":false}],"no-const-assign":2,"no-dupe-keys":2,"no-dupe-args":2,"no-func-assign":2}' game/js
run play node tools/qa/play.js; wait                                                      # these two open three pages each, and are left to themselves
run play_n env QUIET=1 NODE_OPTIONS="$N" node tools/qa/play.js; wait
run touches node tools/qa/touches.js "$O/to"; wait
for i in 0 1 2 3; do run l$i node tools/qa/nacht_loose.js "$O/loose" $i 4; done
run evenings node tools/qa/nacht_evenings.js
run w1 node tools/qa/nacht_story.js "$O/st" whole 0 36
run w2 node tools/qa/nacht_story.js "$O/st" whole 36 72
run w3 node tools/qa/nacht_story.js "$O/st" whole 72
run own node tools/qa/nacht_own.js "$O/st"
run within node tools/qa/nacht_within.js
run quiet node tools/qa/nacht_quiet.js
run hasty node tools/qa/nacht_hasty.js
run names node tools/qa/nacht_names.js
run visible node tools/qa/visible.js
run door node tools/qa/door.js
run public node tools/qa/public.js
run menus node tools/qa/menus.js
run first node tools/qa/first.js
run shut1 env NODE_OPTIONS="$N" node tools/qa/play.js --slow --runs 2 shutup
run shut2 env NODE_OPTIONS="$N" node tools/qa/play.js --rough --phone --runs 2 shutup
run drawer node tools/qa/drawer.js "$O/dr"
run keeps node tools/qa/keeps.js
run story node tools/qa/story.js "$O/sy"
wait; echo; grep -L "^exit 0" "$O"/*.log; grep -hE "BAD|ERROR|ERR |lose " "$O"/*.log | grep -v "NO ERRORS" | sort | uniq -c | head -40; [ -z "$(grep -L '^exit 0' "$O"/*.log)" ] && echo ALL WELL
