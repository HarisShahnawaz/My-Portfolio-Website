
import sharp from 'sharp';
import { readdir, stat } from 'fs/promises';
import { join, basename, extname } from 'path';

const ASSETS_DIR = new URL('../src/assets', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');

const images = [
  'profile.png',
  'fitclub.png',
  'harixai.png',
  'travel.png',
  'screenshot.png',
  'hmastore.png',
  'university.png',
  'home.png',
  'community.png',
  'student.png',
  'vendor.png',
];

console.log('🎨 Compressing images to WebP...\n');

for (const img of images) {
  const inputPath = join(ASSETS_DIR, img);
  const outputPath = join(ASSETS_DIR, img.replace('.png', '.webp'));

  try {
    const before = (await stat(inputPath)).size;
    await sharp(inputPath)
      .webp({ quality: 82, effort: 6 })
      .toFile(outputPath);
    const after = (await stat(outputPath)).size;
    const saved = (((before - after) / before) * 100).toFixed(1);
    console.log(`✅ ${img} → ${img.replace('.png', '.webp')}  (${(before / 1024).toFixed(0)}KB → ${(after / 1024).toFixed(0)}KB, saved ${saved}%)`);
  } catch (err) {
    console.error(`❌ Failed to compress ${img}:`, err.message);
  }
}

console.log('\n✨ Done! Update your imports to use .webp files.');
