# TeleMed — app demo

A working demo of an online video consultation app for clinics in Azerbaijan.
All data is fake and stays in the browser. No real patients, no real payments.

Live: https://telemed-demo-app.netlify.app/

## Run it on your computer
    npm i && npm run dev

## Edit the seed data
Change `src/data/seed.ts` (doctors, patient, clinic, history), then press **Reset demo** in the app.

## Two-tab demo (use Chrome)
1. Patient tab: search "Therapist" → Dr. Aysel → Tue 22, 10:30 → pay (demo).
2. Press **Open doctor in new tab**. Allow camera and microphone in both tabs.
3. Patient: Visits → Join waiting room. Doctor: **Admit**. Chat both ways.
4. Doctor: add a medicine → **Sign & send**. Patient: end call → download the PDF.
5. Open **Behind the scenes**: move the slider, kill a video node, send a record to AWS.

Video sound starts off, so one laptop does not echo. Press "Sound off" to turn it on.
To kill a node *during* a call, open Behind the scenes in a third tab.
One screen only? Turn on **Solo mode** and the doctor is simulated.

The video is a real WebRTC call between two tabs of one browser. It does not connect two different devices.
The backend, cloud diagram, encryption badge, autoscaling and IAM test are simulations.

## Update the live site
Edit, then:

    git add -A && git commit -m "Change" && git push

This redeploys by itself once the repo is linked in Netlify:
Project configuration → Build & deploy → Continuous deployment → Repository → Link repository → GitHub → `telemed`.
Until then, run `npm run build && npx netlify-cli deploy --prod --dir=dist --no-build --site telemed-demo-app`.

## Tests
    npm run build && npm run preview          # terminal 1
    npm i --no-save playwright && npx playwright install chromium
    node tests/e2e.mjs && node tests/kill.mjs # terminal 2

`infra/main.tf` is shown in the app for class. It has not been applied.
