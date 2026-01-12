import sharp from 'sharp';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const svgPath = join(__dirname, '../public/icon.svg');
const publicPath = join(__dirname, '../public');

const svg = readFileSync(svgPath);

// Generate 192x192 icon
await sharp(svg)
  .resize(192, 192)
  .png()
  .toFile(join(publicPath, 'pwa-192x192.png'));

console.log('✅ Created pwa-192x192.png');

// Generate 512x512 icon
await sharp(svg)
  .resize(512, 512)
  .png()
  .toFile(join(publicPath, 'pwa-512x512.png'));

console.log('✅ Created pwa-512x512.png');

// Generate 180x180 apple touch icon
await sharp(svg)
  .resize(180, 180)
  .png()
  .toFile(join(publicPath, 'apple-touch-icon.png'));

console.log('✅ Created apple-touch-icon.png');

// Generate favicon
await sharp(svg)
  .resize(32, 32)
  .png()
  .toFile(join(publicPath, 'favicon.png'));

console.log('✅ Created favicon.png');

// Generate OG image (1200x630)
await sharp(svg)
  .resize(1200, 630, {
    fit: 'cover',
    position: 'center'
  })
  .extend({
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    background: { r: 37, g: 99, b: 235, alpha: 1 }
  })
  .png()
  .toFile(join(publicPath, 'og-image.png'));

console.log('✅ Created og-image.png');

console.log('\n🎉 All icons generated successfully!');
