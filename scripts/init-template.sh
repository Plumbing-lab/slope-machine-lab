#!/usr/bin/env bash
# Replace the template placeholders in every tracked text file.
#
#   __OWNER__          GitHub user or organization   (e.g. octocat)
#   __PROJECT_SLUG__   repository name               (e.g. voltage-drop)
#   __PROJECT_TITLE__  display title                 (e.g. Voltage Drop Calculator)
#
# Usage: bash scripts/init-template.sh [--owner NAME] [--slug NAME] [--title "Title"]
# Values default to the `origin` remote; anything missing is prompted for.

set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

OWNER="" SLUG="" TITLE=""
while [ $# -gt 0 ]; do
  case "$1" in
    --owner) OWNER="$2"; shift 2 ;;
    --slug)  SLUG="$2";  shift 2 ;;
    --title) TITLE="$2"; shift 2 ;;
    -h|--help) sed -n '2,10p' "$0"; exit 0 ;;
    *) echo "ERROR: Unknown argument: $1" >&2; exit 1 ;;
  esac
done

remote="$(git remote get-url origin 2>/dev/null || true)"
if [[ "$remote" =~ github\.com[:/]([^/]+)/([^/]+)$ ]]; then
  OWNER="${OWNER:-${BASH_REMATCH[1]}}"
  SLUG="${SLUG:-${BASH_REMATCH[2]%.git}}"
fi

[ -n "$OWNER" ] || read -rp "GitHub owner: " OWNER
[ -n "$SLUG" ]  || read -rp "Repository name: " SLUG
if [ -z "$TITLE" ]; then
  default_title="$(echo "$SLUG" | tr '-' ' ' | awk '{for(i=1;i<=NF;i++) $i=toupper(substr($i,1,1)) substr($i,2)} 1')"
  read -rp "Display title [$default_title]: " TITLE
  TITLE="${TITLE:-$default_title}"
fi

for v in OWNER SLUG; do
  if [[ ! "${!v}" =~ ^[A-Za-z0-9._-]+$ ]]; then
    echo "ERROR: $v '${!v}' may only contain letters, digits, '.', '_' and '-'." >&2
    exit 1
  fi
done

# Escape characters that are special in a sed replacement.
esc() { printf '%s' "$1" | sed -e 's/[\/&|\\]/\\&/g'; }
o="$(esc "$OWNER")"; s="$(esc "$SLUG")"; t="$(esc "$TITLE")"

count=0
while IFS= read -r -d '' f; do
  [ -f "$f" ] || continue
  [ "$f" = "scripts/init-template.sh" ] && continue
  if command grep -Iq -e '__OWNER__' -e '__PROJECT_SLUG__' -e '__PROJECT_TITLE__' "$f"; then
    sed -i.bak -e "s|__OWNER__|$o|g" -e "s|__PROJECT_SLUG__|$s|g" -e "s|__PROJECT_TITLE__|$t|g" "$f"
    rm -f "$f.bak"
    echo "updated: $f"
    count=$((count + 1))
  fi
done < <(git ls-files -z)

echo
echo "Replaced placeholders in $count file(s): owner=$OWNER slug=$SLUG title=\"$TITLE\""
echo "Next: review with 'git diff', commit, then work through TEMPLATE_SETUP.md."
