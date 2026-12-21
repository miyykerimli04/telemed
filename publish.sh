#!/usr/bin/env bash
# One-command publish: creates the public GitHub repo "telemed", turns on GitHub Pages,
# waits for the first deploy, makes assets/qr.png, pushes it, and checks the live URL.
#
# Needs: git, GitHub CLI (gh), Node.js, curl.   Run from this folder:   ./publish.sh
set -euo pipefail
cd "$(dirname "$0")"

need() { command -v "$1" >/dev/null 2>&1 || { echo "Missing: $1 — please install it first."; exit 1; }; }
need git; need gh; need node; need npm; need curl

if ! gh auth status >/dev/null 2>&1; then
  echo "You are not signed in to GitHub. Running: gh auth login"
  gh auth login
fi

USER_NAME="$(gh api user -q .login)"
REPO="telemed"
URL="https://${USER_NAME}.github.io/${REPO}/"
echo "GitHub user: ${USER_NAME}"
echo "Live URL will be: ${URL}"

# 1. git repo + first commit
[ -d .git ] || git init -b main >/dev/null
git add -A
git -c user.name="${GIT_AUTHOR_NAME:-$USER_NAME}" -c user.email="${GIT_AUTHOR_EMAIL:-${USER_NAME}@users.noreply.github.com}" \
  commit -m "TeleMed: how it works (class project site)" >/dev/null 2>&1 || echo "(nothing new to commit)"
git branch -M main

# 2. public repo + push
if gh repo view "${USER_NAME}/${REPO}" >/dev/null 2>&1; then
  echo "Repo already exists — pushing to it."
  git remote get-url origin >/dev/null 2>&1 || git remote add origin "https://github.com/${USER_NAME}/${REPO}.git"
  git push -u origin main
else
  gh repo create "${REPO}" --public --source=. --remote=origin --push \
    --description "TeleMed — interactive explainer (MİF-1607 Cloud Computing class project)"
fi

# 3. GitHub Pages with source = GitHub Actions
if ! gh api "repos/${USER_NAME}/${REPO}/pages" >/dev/null 2>&1; then
  gh api -X POST "repos/${USER_NAME}/${REPO}/pages" -f build_type=workflow >/dev/null
else
  gh api -X PUT "repos/${USER_NAME}/${REPO}/pages" -f build_type=workflow >/dev/null || true
fi

# 4. wait for the first deploy
wait_for_deploy() {
  echo "Waiting for the deploy workflow…"
  sleep 8
  RUN_ID="$(gh run list --repo "${USER_NAME}/${REPO}" --workflow pages.yml --limit 1 --json databaseId -q '.[0].databaseId' 2>/dev/null || true)"
  [ -n "${RUN_ID}" ] && gh run watch "${RUN_ID}" --repo "${USER_NAME}/${REPO}" --exit-status || true
}
wait_for_deploy

check_live() {
  for i in $(seq 1 30); do
    CODE="$(curl -s -o /dev/null -w '%{http_code}' -L "${URL}" || true)"
    [ "${CODE}" = "200" ] && { echo "HTTP ${CODE} ✓  ${URL}"; return 0; }
    sleep 6
  done
  echo "Not live yet (last HTTP ${CODE}). Check the Actions tab: https://github.com/${USER_NAME}/${REPO}/actions"
  return 1
}
check_live

# 5. QR code of the final URL, committed → push redeploys
( cd scripts && npm install --silent && node make-qr.mjs "${URL}" )
git add assets/qr.png
git -c user.name="${GIT_AUTHOR_NAME:-$USER_NAME}" -c user.email="${GIT_AUTHOR_EMAIL:-${USER_NAME}@users.noreply.github.com}" \
  commit -m "Add QR code for the live URL" >/dev/null 2>&1 || true
git push origin main
wait_for_deploy
check_live

echo
echo "Live URL : ${URL}"
echo "Repo URL : https://github.com/${USER_NAME}/${REPO}"
echo "QR code  : assets/qr.png"
