// "Kill video node" during a live call: both call tabs show Reconnecting, then resume.
import { chromium } from 'playwright';
const URL = process.env.URL ?? 'http://localhost:4173/';
const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
const ctx = await browser.newContext({ permissions: ['camera', 'microphone'] });
const errors = [];
const tab = async (hash) => { const p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && errors.push(m.text())); await p.goto(URL + hash); return p; };
const patient = await tab('#/patient/book/aysel');
await patient.getByRole('button', { name: '10:30' }).click(); await patient.getByRole('button', { name: 'Continue to payment' }).click();
await patient.getByRole('button', { name: /^Pay/ }).click(); await patient.getByRole('button', { name: 'Go to my visits' }).click();
await patient.getByRole('button', { name: 'Join waiting room' }).click();
const doctor = await tab('#/doctor');
await doctor.getByRole('button', { name: 'Admit' }).click();
await patient.locator('.call[data-connected=true]').waitFor({ timeout: 20000 });
const behind = await tab('#/behind');
await behind.getByRole('button', { name: 'Kill video node' }).click();
await Promise.all([patient, doctor].map((p) => p.getByText('Reconnecting…').waitFor()));
await Promise.all([patient, doctor].map((p) => p.getByText('Reconnecting…').waitFor({ state: 'detached', timeout: 5000 })));
console.log('PASS both tabs reconnect and resume');
// Refreshing the patient tab mid-call must reconnect the video.
await patient.reload(); await patient.locator('.call[data-connected=true]').waitFor({ timeout: 20000 });
console.log('PASS call reconnects after a refresh');
console.log('errors:', errors.length ? errors : 'none');
await browser.close();
