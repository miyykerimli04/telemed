// Class demo script, run against `npm run preview`. Needs Playwright.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const URL = process.env.URL ?? 'http://localhost:4173/';
mkdirSync('test-results', { recursive: true });
const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, permissions: ['camera', 'microphone'], acceptDownloads: true });
const errors = [];
const watch = (p, who) => { p.on('console', (m) => ['error', 'warning'].includes(m.type()) && errors.push(`${who}: ${m.text()}`)); p.on('pageerror', (e) => errors.push(`${who}: ${e.message}`)); };
const shot = (p, n) => p.screenshot({ path: `test-results/${n}.png` });
const ok = (s) => console.log('PASS', s);

const patient = await ctx.newPage(); watch(patient, 'patient');
await patient.goto(URL);
await patient.getByRole('heading', { name: 'Hello, Leyla' }).waitFor();
await patient.getByText('Dr. Aysel Mammadova').waitFor(); await shot(patient, '01-home');
await patient.getByLabel('Search', { exact: true }).fill('Therapist'); await patient.keyboard.press('Enter');
await patient.getByText('Dr. Aysel Mammadova').click();
await patient.getByRole('button', { name: /Book video visit/ }).click();
await patient.getByRole('button', { name: /Tue 22/ }).click();
await patient.getByRole('button', { name: '10:30' }).click(); await shot(patient, '02-booking');
await patient.getByRole('button', { name: 'Continue to payment' }).click();
await patient.getByRole('button', { name: 'Pay 20 AZN (demo)' }).waitFor();
if (await patient.locator('.phone input').count()) throw new Error('inputs on payment screen');
await patient.getByRole('button', { name: 'Pay 20 AZN (demo)' }).click();
await patient.getByText('Payment successful').waitFor(); await shot(patient, '03-paid'); ok('search, book, pay');

const [doctor] = await Promise.all([ctx.waitForEvent('page'), patient.getByRole('button', { name: 'Open doctor in new tab' }).click()]);
watch(doctor, 'doctor');
await doctor.getByText('New booking: Leyla Hasanova, 10:30').waitFor(); await shot(doctor, '04-doctor'); ok('booking appears for doctor');

await patient.getByRole('button', { name: 'Go to my visits' }).click();
await patient.getByRole('button', { name: 'Join waiting room' }).click();
await patient.getByText('will join shortly').waitFor(); await patient.locator('.preview video').waitFor(); await shot(patient, '05-waiting');
await doctor.getByRole('button', { name: 'Admit' }).click();
await patient.locator('.call[data-connected=true]').waitFor({ timeout: 20000 });
await doctor.locator('.stage[data-connected=true]').waitFor({ timeout: 20000 });
for (const p of [patient, doctor]) await p.waitForFunction(() => [...document.querySelectorAll('.remote video')].some((v) => v.videoWidth > 0));
ok('WebRTC connected, remote video in both tabs');
await patient.getByRole('button', { name: 'Chat', exact: true }).click();
await patient.getByLabel('Message').fill('Salam, doctor'); await patient.keyboard.press('Enter');
await doctor.getByText('Salam, doctor').waitFor();
await doctor.getByLabel('Message').fill('Hello Leyla'); await doctor.getByLabel('Message').press('Enter');
await patient.getByText('Hello Leyla', { exact: true }).waitFor(); ok('chat both ways');
await patient.getByRole('button', { name: 'Close chat' }).click(); await patient.waitForTimeout(800);
await shot(patient, '06-call-patient'); await shot(doctor, '07-call-doctor');

await doctor.getByRole('button', { name: /Paracetamol/ }).click();
await doctor.getByRole('button', { name: 'Sign & send' }).click();
await doctor.getByText(/Sent to patient/).waitFor();
await patient.getByRole('button', { name: 'End call' }).click();
await patient.getByRole('heading', { name: 'e-Prescription' }).waitFor(); await patient.waitForTimeout(500); await shot(patient, '08-summary');
const [dl] = await Promise.all([patient.waitForEvent('download'), patient.getByRole('button', { name: 'Download PDF' }).click()]);
await dl.saveAs('test-results/rx.pdf'); ok('prescription on patient + PDF ' + dl.suggestedFilename());

await patient.getByRole('link', { name: 'Behind the scenes' }).click();
for (const line of ['POST /bookings', 'UDP media', 'POST /prescriptions', 's3:PutObject', 'Vault transit/encrypt']) await patient.locator('.ev', { hasText: line }).first().waitFor();
await patient.getByLabel('Hour of day').fill('17');
if ((await patient.getByTestId('nodes').innerText()) !== '4') throw new Error('nodes at 17:00 != 4');
await patient.getByRole('button', { name: 'Kill video node' }).click();
await patient.getByRole('button', { name: 'Send record to AWS' }).click();
await patient.getByText('✗ Blocked at the border').waitFor(); await patient.waitForTimeout(900); await shot(patient, '09-behind'); ok('behind the scenes logs, 4 nodes, AWS blocked');
for (let i = 0; i < 3; i++) await patient.getByRole('button', { name: '+300 spike' }).click();
await patient.getByText('Scaling limit reached').waitFor(); ok('scaling limit');
await patient.getByRole('button', { name: 'Terraform' }).click(); await shot(patient, '10-terraform'); await patient.getByRole('button', { name: 'Close', exact: true }).click();

await patient.getByRole('link', { name: 'Clinic' }).click();
await patient.getByText('Visits per day').waitFor(); await shot(patient, '11-clinic');
await patient.getByRole('link', { name: 'Doctors' }).click();
const bill = async () => patient.getByTestId('bill').innerText();
if ((await bill()) !== '354 AZN') throw new Error('bill ' + await bill());
await patient.getByPlaceholder(/New doctor/).fill('Test Person'); await patient.getByRole('button', { name: 'Add doctor' }).click();
await patient.getByText('413 AZN').waitFor(); ok('clinic bill updates');

// Kill node during a live call, then solo mode, then phone size.
await patient.getByRole('button', { name: 'Reset demo' }).click(); await patient.waitForTimeout(1500);
await patient.getByRole('checkbox', { name: 'Solo mode' }).click();
await patient.waitForFunction(() => document.querySelector('.solo input').checked);
const phone = await ctx.newPage(); watch(phone, 'phone'); await phone.setViewportSize({ width: 390, height: 844 });
await phone.goto(URL + '#/patient'); await phone.getByRole('heading', { name: 'Hello, Leyla' }).waitFor(); await shot(phone, '12-phone-home');
await phone.getByText('Dr. Aysel Mammadova').click(); await phone.getByRole('button', { name: /Book video visit/ }).click();
await phone.getByRole('button', { name: '10:30' }).click(); await phone.getByRole('button', { name: 'Continue to payment' }).click();
await phone.getByRole('button', { name: /^Pay/ }).click(); await phone.getByRole('button', { name: 'Go to my visits' }).click();
await phone.getByRole('button', { name: 'Join waiting room' }).click();
await phone.locator('.call').waitFor({ timeout: 15000 });
await phone.getByText('e-Prescription received').waitFor({ timeout: 20000 }); await shot(phone, '13-phone-solo');
await phone.getByRole('button', { name: 'End call' }).click(); await phone.getByRole('heading', { name: 'e-Prescription' }).waitFor(); ok('solo mode end to end on phone size');
for (const [hash, n] of [['doctor', '14'], ['clinic', '15'], ['behind', '16']]) { await phone.goto(URL + '#/' + hash); await phone.waitForTimeout(700); const w = await phone.evaluate(() => document.documentElement.scrollWidth); console.log(hash, 'page width on phone', w); await shot(phone, `${n}-phone-${hash}`); }
console.log('console errors/warnings:', errors.length ? errors : 'none');
await browser.close();
