import QRCode from 'qrcode';
const url = process.argv[2] ?? 'https://telemed-demo-app.netlify.app/';
await QRCode.toFile('public/qr.png', url, { width: 1000, margin: 4, color: { dark: '#000000', light: '#FFFFFF' } });
console.log('public/qr.png →', url);
