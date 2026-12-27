import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const srcDir = path.join(root, 'public/images/projects');
const outDir = path.join(root, 'public/images/final');
await fs.mkdir(outDir, { recursive: true });

const projects = [
  'arched-house',
  'villa-aurelia',
  'girgaon-sky',
  'worli-waterline',
  'connaught-salon',
  'noor-bagh',
  'solis-pendants',
  'fold-chair',
];

const extras = [
  'extra-noir-kitchen',
  'extra-sienna-suite',
  'extra-sage-salon',
  'extra-moody-lounge',
  'extra-brass-lamp',
  'extra-atelier-stool',
  'extra-stair-house',
  'extra-desert-resort',
];

for (const name of [...projects, ...extras]) {
  const input = path.join(srcDir, `${name}.jpg`);
  const meta = await sharp(input).metadata();
  const targetW = name.startsWith('extra-') ? 1400 : 1800;
  await sharp(input)
    .resize({ width: targetW, withoutEnlargement: true })
    .webp({ quality: 82, effort: 5 })
    .toFile(path.join(outDir, `${name}.webp`));
  console.log(name, meta.width, 'x', meta.height);
}

// Raw architectural shell derivations for the before/after curtains.
for (const name of projects) {
  const input = path.join(srcDir, `${name}.jpg`);
  const meta = await sharp(input).metadata();
  const w = 1600;
  const h = Math.round((meta.height / meta.width) * w);
  const raw = await sharp(input)
    .resize({ width: w })
    .grayscale()
    .linear(1.16, -14)
    .tint({ r: 196, g: 193, b: 187 })
    .modulate({ brightness: 0.92 })
    .toBuffer();

  const overlay = Buffer.from(`
  <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs>
      <filter id="grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" seed="11" result="n"/>
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.36  0 0 0 0 0.35  0 0 0 0 0.33  0 0 0 0.55 0"/>
      </filter>
      <linearGradient id="wash" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#171614" stop-opacity="0.32"/>
        <stop offset="0.45" stop-color="#706c64" stop-opacity="0.0"/>
        <stop offset="1" stop-color="#0f0e0d" stop-opacity="0.38"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" filter="url(#grain)" opacity="0.34"/>
    <rect width="100%" height="100%" fill="url(#wash)"/>
    <g stroke="#f4f0e6" stroke-opacity="0.16" stroke-width="1">
      <path d="M ${w * 0.08} 0 V ${h} M ${w * 0.92} 0 V ${h} M 0 ${h * 0.12} H ${w} M 0 ${h * 0.88} H ${w}"/>
    </g>
  </svg>`);

  await sharp(raw)
    .composite([{ input: overlay, blend: 'overlay' }])
    .webp({ quality: 78, effort: 5 })
    .toFile(path.join(outDir, `${name}-before.webp`));
}

for (const name of ['partner-kabir', 'partner-ira']) {
  const input = path.join(srcDir, `${name}.jpg`);
  const raw = await sharp(input)
    .resize({ width: 1100, height: 1375, fit: 'cover', position: 'attention' })
    .modulate({ saturation: 0.84, brightness: 0.98 })
    .toBuffer();
  await sharp(raw)
    .webp({ quality: 84, effort: 5 })
    .toFile(path.join(outDir, `${name}.webp`));
  await sharp(raw)
    .grayscale()
    .linear(1.08, -8)
    .webp({ quality: 80, effort: 5 })
    .toFile(path.join(outDir, `${name}-bw.webp`));
  console.log(name, 'portrait processed');
}

// Tighter crop for the main hero / cards
console.log('Image pipeline complete.');
