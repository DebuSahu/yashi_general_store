const fs = require('fs');
const path = require('path');

const distDir = path.resolve(__dirname, '../client/dist');
const docsDir = path.resolve(__dirname, '../docs');

console.log('Syncing from', distDir, 'to', docsDir);

if (!fs.existsSync(distDir)) {
  console.error('client/dist does not exist! Run build first.');
  process.exit(1);
}

// 1. Clean docs/assets
const docsAssetsDir = path.join(docsDir, 'assets');
if (fs.existsSync(docsAssetsDir)) {
  fs.rmSync(docsAssetsDir, { recursive: true, force: true });
}
fs.mkdirSync(docsAssetsDir, { recursive: true });

// 2. Copy client/dist/assets to docs/assets
const distAssetsDir = path.join(distDir, 'assets');
if (fs.existsSync(distAssetsDir)) {
  fs.cpSync(distAssetsDir, docsAssetsDir, { recursive: true });
}

// 3. Copy index.html -> docs/index.html and docs/404.html
const distIndex = path.join(distDir, 'index.html');
fs.copyFileSync(distIndex, path.join(docsDir, 'index.html'));
fs.copyFileSync(distIndex, path.join(docsDir, '404.html'));

// 4. Copy PWA & Play Store files (manifest, service worker, privacy policy, icons, .well-known)
for (const fileName of ['manifest.webmanifest', 'sw.js', 'privacy-policy.html']) {
  const src = path.join(distDir, fileName);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(docsDir, fileName));
  }
}

for (const dirName of ['images', 'icons', '.well-known']) {
  const srcDir = path.join(distDir, dirName);
  if (fs.existsSync(srcDir)) {
    const destDir = path.join(docsDir, dirName);
    fs.mkdirSync(destDir, { recursive: true });
    fs.cpSync(srcDir, destDir, { recursive: true });
  }
}

// 5. Ensure .nojekyll exists
const nojekyll = path.join(docsDir, '.nojekyll');
if (!fs.existsSync(nojekyll)) {
  fs.writeFileSync(nojekyll, '');
}

console.log('Synced successfully to docs/!');
