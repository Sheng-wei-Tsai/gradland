#!/bin/bash
# Is another blog post due? Reads content/posts file names on stdin.
# Exit 0: yes. Exit 1: no, with the reason on stdout.
#
# One rule for every trigger (the cron in idle-posts.yml, manual runs, and
# scripts/claude-idle-trigger.sh): at most 2 posts in any 7 days, at least
# 3 days apart. TODAY=YYYY-MM-DD overrides the UTC date in tests.

TODAY="${TODAY:-$(date -u +%Y-%m-%d)}"

days_ago() {   # BSD date (macOS), then GNU date (CI)
  date -u -j -v-"$1"d -f %Y-%m-%d "$TODAY" +%Y-%m-%d 2>/dev/null || date -u -d "$TODAY -$1 days" +%Y-%m-%d
}
WEEK_START=$(days_ago 6)
GAP_START=$(days_ago 2)
if [ -z "$WEEK_START" ] || [ -z "$GAP_START" ]; then
  echo "could not work out the date window"
  exit 1
fi

DATES=$(grep -oE '^[0-9]{4}-[0-9]{2}-[0-9]{2}' || true)
since() { printf '%s\n' "$DATES" | awk -v from="$1" '$0 != "" && $0 >= from { n++ } END { print n + 0 }'; }

if [ "$(since "$WEEK_START")" -ge 2 ]; then echo "2 posts already published since $WEEK_START"; exit 1; fi
if [ "$(since "$GAP_START")" -ge 1 ]; then echo "a post was published since $GAP_START"; exit 1; fi
echo "due"
