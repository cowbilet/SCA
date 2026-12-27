#!/bin/bash
# UserPromptSubmit hook: on "next" or "done", reminds Claude to stop at the end of a plan step.
prompt=$(jq -r '.prompt // empty' | tr '[:upper:]' '[:lower:]' | tr -d '[:space:][:punct:]')
case "$prompt" in
  next|done) echo "If that finished a PLAN.md step (e.g. 1.2), don't start the next: update PLAN.md (with the git branch to resume on) and tell the user to /clear." ;;
esac
