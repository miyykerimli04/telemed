#!/usr/bin/env bash
# Publishes this folder: GitHub repo "telemed" (replaces the old explainer) and Netlify "telemed-demo-app".
set -euo pipefail
SRC="$(cd "$(dirname "$0")" && pwd)"
SITE="telemed-demo-app"

gh auth status >/dev/null 2>&1 || gh auth login
OWNER="$(gh api user -q .login)"
gh repo view "$OWNER/telemed" >/dev/null 2>&1 || gh repo create telemed --public
gh auth setup-git

WORK="$(mktemp -d)/telemed"
git clone -q "https://github.com/$OWNER/telemed.git" "$WORK"
cd "$WORK"
git checkout -q -B main
git rm -rq --ignore-unmatch . >/dev/null
(cd "$SRC" && tar cf - --exclude node_modules --exclude dist --exclude .git --exclude .netlify --exclude test-results .) | tar xf -

echo "Building..."
npm ci --no-audit --no-fund
npm run build

git add -A
git diff --cached --quiet || git -c user.name="Anar Najafli" -c user.email="anar@example.invalid" commit -qm "TeleMed app demo"
git push -q -u origin main

# The old explainer is also live on GitHub Pages. Turn that off.
gh api -X DELETE "repos/$OWNER/telemed/pages" >/dev/null 2>&1 || true

echo "Deploying to Netlify..."
npx --yes netlify-cli status >/dev/null 2>&1 || npx --yes netlify-cli login
npx --yes netlify-cli deploy --prod --dir=dist --no-build --site "$SITE"

echo
echo "Live:  https://$SITE.netlify.app/"
echo "Repo:  https://github.com/$OWNER/telemed"
echo "Code is in: $WORK"
echo "For auto-deploy on push: Netlify > $SITE > Project configuration > Build & deploy > Continuous deployment > Link repository."
