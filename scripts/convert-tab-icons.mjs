/**
 * Converts SVG tab icons to PNG at @1x / @2x / @3x for use with react-native-bottom-tabs.
 * Run once: node scripts/convert-tab-icons.mjs
 */
import { Resvg } from '@resvg/resvg-js';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

const icons = [
  'ic_tab_home',
  'ic_tab_home_green',
  'ic_tab_rentals',
  'ic_tab_rentals_green',
  'ic_tab_booking',
  'ic_tab_booking_green',
  'ic_tab_scan',
  'ic_tab_scan_green',
];

const SIZES = [
  { suffix: '',      size: 30 },
  { suffix: '@2x',   size: 60 },
  { suffix: '@3x',   size: 90 },
];

const outDir = join(ROOT, 'assets', 'images', 'tab-icons');
mkdirSync(outDir, { recursive: true });

for (const icon of icons) {
  const svgPath = join(ROOT, 'assets', 'vector', `${icon}.svg`);
  const svg = readFileSync(svgPath, 'utf8');

  for (const { suffix, size } of SIZES) {
    const resvg = new Resvg(svg, {
      fitTo: { mode: 'width', value: size },
    });
    const pngData = resvg.render();
    const pngBuffer = pngData.asPng();
    const outPath = join(outDir, `${icon}${suffix}.png`);
    writeFileSync(outPath, pngBuffer);
    console.log(`✓ ${icon}${suffix}.png  (${size}px)`);
  }
}

console.log('\nDone! PNGs written to assets/images/tab-icons/');
