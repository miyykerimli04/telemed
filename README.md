# TeleMed — "How it works"

An interactive explainer for the TeleMed pitch (MİF-1607 Cloud Computing, ASOIU, Anar Najafli, 21 December 2026).
It is **not** the real product — it shows how the system works. Banner on every page: *"Class project demo — no real patient data, no real bookings."*

Plain static site: `index.html`, `styles.css`, `main.js`, and the `assets/` folder. No framework, no build step, no backend, no cookies, no analytics.

```
index.html          empty shell (fonts + scripts)
styles.css          all colours (top of file) and layout
main.js             ALL text and numbers (the DATA object at the top) + the code that draws the page
assets/screens/     put s1.png … s4.png here (780×1688)
assets/qr.png       QR code of the live URL (made by scripts/make-qr.mjs)
infra/main.tf       the Terraform file shown in section 12
infra/variables.tf  its variables
scripts/            QR generator
publish.sh          one-command first publish (see below)
.github/workflows/pages.yml   redeploys on every push to main
```

## 1. Edit text and numbers

Open **`main.js`**. The top of the file (everything before the line `PART 2 — CODE`) is one object called `DATA`. Every word and number on the page is in it. Change it, save, deploy.

| Section on the page | Where in `DATA` |
|---|---|
| Banner, nav labels, repo link | `DATA.site` |
| 1 Hero (title, subtitle, pills, class line) | `DATA.hero` |
| 2 The problem (68 %, doctors per 10,000, pain cards, source) | `DATA.problem` |
| 3 The app (screen names, caption) | `DATA.app` |
| 4 How a visit works (steps, stat strip) | `DATA.visit` |
| 5 Architecture (box texts, the 6 request steps, legend) | `DATA.arch` |
| 6 Autoscaling (calls per hour, node limits, assumptions, cost labels) | `DATA.scale` |
| 7 Network & IAM (subnet table, policies, “Ask the policy” answers) | `DATA.net` |
| 8 Engineering choices (K8s vs serverless, table, kill-node text) | `DATA.eng` |
| 9 Business model (prices, features, price check) | `DATA.biz` |
| 10 Market & competition (TAM/SAM/SOM, why now, competitor table) | `DATA.market` |
| 11 The trade-off | `DATA.trade` |
| 12 Infrastructure as Code (block explanations, the code itself) | `DATA.iac` |
| 13 Sources & assumptions | `DATA.sources` |
| 14 Footer | `DATA.footer` |

Things that are **calculated**, so you only change the inputs:

* Nodes needed = `max(2, ceil(calls / 100) + 1)`, capped at 8 — from `DATA.scale.calls`, `assumption.callsPerNode`, `minNodes`, `maxNodes`.
* Cost box (70 vs 96 node-hours, “27 % less”) — computed from the same data.
* SOM = doctors × average price × 12 — from `DATA.market.som`.

Colours: change the `:root { … }` block at the top of `styles.css`.

### The Terraform file
The code in section 12 is `DATA.iac.code` in `main.js`. If you edit `infra/main.tf`, paste the same text into `DATA.iac.code` (keep it identical). If you add/rename resources, adjust the `DATA.iac.blocks` list (each block starts at the first line that contains its `start` text).

## 2. Add the phone screenshots

1. Export your Figma screens as PNG, 780×1688 px, named `s1.png`, `s2.png`, `s3.png`, `s4.png`.
2. Put them in `assets/screens/`.
3. In `main.js` set **`screensReady: true`** inside `DATA.app` (it is `false` now, which shows drawn placeholder phones).
4. Push (see next section).

Other images: put them in `assets/`, and always write alt text (`alt="…"`) when you add an `<img>`.

## 3. How deploying works

```
edit a file  →  git add .  &&  git commit -m "what I changed"  &&  git push  →  site updates in about a minute
```

* The workflow `.github/workflows/pages.yml` runs on every push to `main`: it copies `index.html`, `styles.css`, `main.js`, `assets/` and `infra/` into a folder and publishes it with GitHub Pages (`actions/upload-pages-artifact` + `actions/deploy-pages`).
* Watch progress in the repo's **Actions** tab. When the run is green the new version is live.
* Live address: `https://<your-github-username>.github.io/telemed/`
* Pages must be set to **Source: GitHub Actions** (Settings → Pages). `publish.sh` does this for you.

### First publish (once)
Install git, [GitHub CLI](https://cli.github.com), Node.js and curl. Then, in this folder:

```
./publish.sh
```

It signs you in (`gh auth login`) if needed, creates the public repo `telemed`, enables Pages, waits for the first deploy, generates `assets/qr.png` for the live URL, commits and pushes it, and finally prints the live URL after checking that it answers HTTP 200.

To regenerate the QR code by hand: `cd scripts && npm install && node make-qr.mjs https://<username>.github.io/telemed/`.

## 4. Present mode
Click **Present mode** in the top bar: every section becomes a full-screen slide.
`→` / `PageDown` next · `←` / `PageUp` previous · `↓` / `↑` scroll a tall slide, then move on · `Home` / `End` · `Esc` exit. On a phone, swipe left/right.
(After you use a slider or dropdown, the arrow keys go back to moving between slides.)

## 5. Checks you can run
* `node --check main.js` — syntax.
* `tofu fmt -check infra/` (or `terraform fmt -check infra/`) — formatting of the Terraform files.
* Open `index.html` through any local web server (`python3 -m http.server`) — double-clicking the file also works, but the code highlighting needs internet.

## Notes
* Fonts (Montserrat, Inter, JetBrains Mono) come from Google Fonts and Prism.js from cdnjs — the only external requests. Without internet the page still works, with fallback fonts and plain code.
* `infra/` is written for the G-Core provider, region Baku. It is **not applied** to any real account.
* Numbers and sources are from the class research; where a source was not available the page says “not stated”.
* Lambda's 15-minute limit is the standard per-invocation maximum in AWS's quotas page; AWS also lists a longer limit for its newer “Managed Instances” mode (async only). If asked, say “standard Lambda: 15 minutes”.
