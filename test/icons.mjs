import puppeteer from 'puppeteer-core'; import fs from 'fs';
const svg = fs.readFileSync('site/favicon.svg', 'utf8');
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] }); const p = await b.newPage();
const out = {};
for (const [name, size, pad] of [['favicon-16.png', 16, 0], ['favicon-32.png', 32, 0], ['icon-192.png', 192, 0], ['icon-512.png', 512, 0], ['apple-touch-icon.png', 180, 1]]) {
  await p.setViewport({ width: size, height: size });
  const inner = pad ? `<div style="width:${size}px;height:${size}px;background:#15181D;display:flex;align-items:center;justify-content:center"><div style="width:${size*.72}px;height:${size*.72}px">${svg.replace('<rect x="1" y="1" width="22" height="22" rx="3" fill="#15181D"/>','')}</div></div>` : `<div style="width:${size}px;height:${size}px">${svg}</div>`;
  await p.setContent(`<body style="margin:0;background:transparent">${inner}<style>svg{width:100%;height:100%;display:block}</style></body>`);
  await p.screenshot({ path: 'site/' + name, omitBackground: !pad }); }
await b.close();
// favicon.ico (PNG-in-ICO, 32px)
const png = fs.readFileSync('site/favicon-32.png'); const h = Buffer.alloc(22); h.writeUInt16LE(0, 0); h.writeUInt16LE(1, 2); h.writeUInt16LE(1, 4); h[6] = 32; h[7] = 32; h.writeUInt16LE(1, 10); h.writeUInt16LE(32, 12); h.writeUInt32LE(png.length, 14); h.writeUInt32LE(22, 18);
fs.writeFileSync('site/favicon.ico', Buffer.concat([h, png]));
fs.writeFileSync('site/site.webmanifest', JSON.stringify({ name: 'Sluice · AI Data Gate', short_name: 'Sluice', start_url: './', display: 'standalone', background_color: '#F4F5F7', theme_color: '#15181D', icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }] }, null, 1));
