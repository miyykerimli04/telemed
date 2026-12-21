// Generates assets/qr.png — a black-on-white QR code of the live URL.
// Usage:  cd scripts && npm install && node make-qr.mjs https://YOUR-NAME.github.io/telemed/
import QRCode from 'qrcode';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const url = process.argv[2];
if (!url) { console.error('Usage: node make-qr.mjs <url>'); process.exit(1); }
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'qr.png');

await QRCode.toFile(out, url, {
  type: 'png',
  width: 1200,            // at least 1000 px
  margin: 4,              // white quiet zone
  errorCorrectionLevel: 'M',
  color: { dark: '#000000', light: '#FFFFFF' }
});
console.log('Wrote', out, 'for', url);
