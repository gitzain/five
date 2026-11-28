// Assemble the static GitHub Pages site from the single-file app.
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const out = path.join(root, '_site');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const app = fs.readFileSync(path.join(root, 'five.html'));
fs.writeFileSync(path.join(out, 'index.html'), app);
fs.writeFileSync(path.join(out, 'five.html'), app);

for (const file of ['icon.svg', 'manifest.webmanifest', 'sw.js', 'screenshot.jpeg']) {
  fs.copyFileSync(path.join(root, file), path.join(out, file));
}

console.log(`Built ${path.relative(root, out)}/ with index.html and app assets.`);
