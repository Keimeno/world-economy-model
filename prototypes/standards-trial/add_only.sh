#!/bin/sh
# The add-only check, tried in a temporary repository: old entries may not be changed, deleted or renamed, history may not be rewritten,
# and a check with nothing to compare with counts as failed.      sh add_only.sh
set -e; D=$(mktemp -d); cd "$D"; git init -q -b main .; git config user.email test@example.org; git config user.name test; git config commit.gpgsign false
mkdir ledger; echo '{"value":18.6}' > ledger/1.json; git add -A; git commit -qm one; git branch published
verdict() { git add -A; if ! out=$(git diff --cached --name-status --diff-filter=MDRT -M "${2:-published}" -- ledger 2>/dev/null) || [ -n "$out" ]; then echo "refused  $1"; else echo "allowed  $1"; fi; git reset -q --hard published; git clean -qfd; }
echo '{"value":18.7}' > ledger/1.json; verdict "old entry changed"
rm ledger/1.json; verdict "old entry deleted"
git mv ledger/1.json ledger/9.json; verdict "old entry renamed"
echo '{"value":18.7,"replaces":1}' > ledger/2.json; verdict "new entry added (has to be allowed)"
verdict "nothing to compare with" nothing-there
git commit -q --amend -m rewritten; if git merge-base --is-ancestor published HEAD 2>/dev/null; then echo "allowed  history rewritten"; else echo "refused  history rewritten"; fi
rm -rf "$D"
