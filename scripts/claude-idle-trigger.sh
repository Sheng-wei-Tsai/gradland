#!/bin/bash
# Runs in background when a Claude Code session ends in this project.
# Two-phase dispatch using Claude Code Pro quota (no ANTHROPIC_API_KEY):
#
#   60 min idle → dispatch idle-posts.yml FIRST (quick, light quota use), only
#                 when a post is due: at most twice a week, 3 days apart
#   90 min idle → dispatch autonomous-loop.yml (heavier Opus+Sonnet work)
#
# Post fires first so it always gets quota before the loop can exhaust it.
# Both phases cancelled by scripts/claude-cancel-trigger.sh when user returns.
#
# Guards before dispatching:
#   1. Quota not already exhausted today (quota-exhausted/<date> sentinel branch)
#   2. Loop not already ran today (analysis/<date> sentinel branch)
#   3. Past the 14:00 UTC Pro subscription reset window (avoids firing mid-quota)

REPO="Sheng-wei-Tsai/gradland"
PID_FILE="$HOME/.claude/idle-trigger-gradland.pid"
LOG="$HOME/.claude/idle-trigger.log"
IDLE_MINUTES=60
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
POST_STAMP="$HOME/.claude/idle-posts-last-dispatch"
POST_GAP_SECONDS=$(( 3 * 24 * 60 * 60 ))

echo $$ > "$PID_FILE"

sleep $(( IDLE_MINUTES * 60 ))

# Still alive? User was idle for 60 min. Run guards before dispatching.
if [ -f "$PID_FILE" ] && [ "$(cat "$PID_FILE")" = "$$" ]; then
  TODAY=$(date -u +%Y-%m-%d)

  # Guard 1: skip if reset epoch is in the future (still within the rate-limited window)
  RESET_STATE="$HOME/.claude/.reset_notifier_state"
  if [ -f "$RESET_STATE" ]; then
    RESET_EPOCH=$(tr -d '[:space:]' < "$RESET_STATE")
    NOW_EPOCH=$(date +%s)
    if [ "$NOW_EPOCH" -lt "$RESET_EPOCH" ]; then
      RESET_AT=$(date -r "$RESET_EPOCH" "+%Y-%m-%d %H:%M %Z" 2>/dev/null || date -d "@$RESET_EPOCH" "+%Y-%m-%d %H:%M %Z" 2>/dev/null || echo "epoch=$RESET_EPOCH")
      echo "[idle-trigger $(date -u)] Quota resets at ${RESET_AT} — still rate-limited, skipping" >> "$LOG"
      rm -f "$PID_FILE"
      exit 0
    fi
  fi

  # Guard 2: skip if quota already exhausted today
  EXHAUSTED=$(gh api "repos/${REPO}/git/refs/heads/quota-exhausted/${TODAY}" \
    --silent 2>/dev/null && echo "1" || echo "0")
  if [ "$EXHAUSTED" = "1" ]; then
    echo "[idle-trigger $(date -u)] Quota exhausted today — skipping dispatch" >> "$LOG"
    rm -f "$PID_FILE"
    exit 0
  fi

  # Phase 1: dispatch the blog post FIRST — light quota use, must run before loop
  # Two checks: what is published on main, and when this Mac last asked. The second
  # stops a run that publishes nothing from being dispatched again every day.
  LAST_DISPATCH=$(tr -cd '0-9' < "$POST_STAMP" 2>/dev/null)
  if [ $(( $(date +%s) - ${LAST_DISPATCH:-0} )) -lt "$POST_GAP_SECONDS" ]; then
    echo "[idle-trigger $(date -u)] Dispatched idle-posts within the last 3 days — skipping" >> "$LOG"
  elif ! POSTS=$(gh api "repos/${REPO}/contents/content/posts?ref=main" --jq '.[].name' 2>/dev/null) || [ -z "$POSTS" ]; then
    echo "[idle-trigger $(date -u)] Could not list published posts — skipping idle-posts" >> "$LOG"
  elif ! REASON=$(printf '%s\n' "$POSTS" | bash "$SCRIPT_DIR/idle-posts-due.sh"); then
    echo "[idle-trigger $(date -u)] Skipping idle-posts: ${REASON}" >> "$LOG"
  else
    echo "[idle-trigger $(date -u)] Dispatching idle-posts for ${TODAY}" >> "$LOG"
    if gh workflow run idle-posts.yml --repo "$REPO" >> "$LOG" 2>&1; then
      date +%s > "$POST_STAMP"
    fi
  fi

  # Phase 2: wait 30 more minutes then dispatch autonomous loop (heavier)
  sleep 1800

  if [ -f "$PID_FILE" ] && [ "$(cat "$PID_FILE")" = "$$" ]; then
    TODAY2=$(date -u +%Y-%m-%d)

    # Guard: skip autonomous loop if already ran today
    ANALYSIS=$(gh api "repos/${REPO}/git/refs/heads/analysis/${TODAY2}" \
      --silent 2>/dev/null && echo "1" || echo "0")
    if [ "$ANALYSIS" = "1" ]; then
      echo "[idle-trigger $(date -u)] Loop already ran today — skipping autonomous loop dispatch" >> "$LOG"
    else
      SESSION_ID="idle-$(date -u +%Y%m%dT%H%M)"
      echo "[idle-trigger $(date -u)] Dispatching autonomous loop session=${SESSION_ID}" >> "$LOG"
      gh workflow run autonomous-loop.yml \
        --repo "$REPO" \
        --field iteration=1 \
        --field session_id="$SESSION_ID" \
        >> "$LOG" 2>&1
    fi
    rm -f "$PID_FILE"
  fi
fi
