#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const projectDir = path.resolve(__dirname, '..');
const webDir = fs.existsSync(path.join(projectDir, 'www', 'index.html'))
  ? path.join(projectDir, 'www')
  : projectDir;

const assetsDir = path.join(webDir, 'assets');
const outputFile = path.join(webDir, 'photo-manifest.js');

const allowed = new Set([
  '.jpg', '.jpeg', '.png', '.webp',
  '.gif', '.avif', '.bmp'
]);

if (!fs.existsSync(assetsDir)) {
  console.error('Folder assets tidak ditemukan:', assetsDir);
  process.exit(1);
}

const files = fs.readdirSync(assetsDir, { withFileTypes: true })
  .filter(entry =>
    entry.isFile() &&
    allowed.has(path.extname(entry.name).toLowerCase())
  )
  .map(entry => entry.name)
  .sort((a, b) =>
    a.localeCompare(b, 'id', {
      numeric: true,
      sensitivity: 'base'
    })
  );

const photos = [];

files.forEach((oldName, index) => {
  const ext = path.extname(oldName).toLowerCase();
  const newName = `foto${index + 1}.jpg`;

  const oldPath = path.join(assetsDir, oldName);
  const newPath = path.join(assetsDir, newName);

  if (oldName !== newName) {
    if (fs.existsSync(newPath)) {
      console.error(`Nama tujuan sudah ada: ${newName}`);
      process.exit(1);
    }

    fs.renameSync(oldPath, newPath);
    console.log(`${oldName} -> ${newName}`);
  }

  photos.push(`assets/${newName}`);
});

const js = `// Generated automatically.
window.AUTO_PHOTO_FILES = ${JSON.stringify(photos, null, 2)};
`;

fs.writeFileSync(outputFile, js, 'utf8');

console.log(`\nBerhasil: ${photos.length} foto dinormalisasi.`);
console.log(`Manifest: ${outputFile}`);
