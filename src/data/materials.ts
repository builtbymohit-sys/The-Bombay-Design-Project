export type MaterialId = 'travertine' | 'oak' | 'linen' | 'brass' | 'plaster';

export interface AtelierMaterial {
  id: MaterialId;
  index: string;
  name: string;
  shortName: string;
  origin: string;
  finish: string;
  composition: string;
  character: string;
  description: string;
  application: string;
  swatch: [string, string, string];
  roughness: number;
  metalness: number;
  bumpScale: number;
  specs: { label: string; value: string }[];
}

export const materials: AtelierMaterial[] = [
  {
    id: 'travertine',
    index: 'M—01',
    name: 'Honed Roman Travertine',
    shortName: 'Roman Travertine',
    origin: 'Tivoli, Lazio',
    finish: 'Honed · 220 grit',
    composition: 'Calcareous sinter, 20mm slab',
    character: 'Quiet, porous, mineral',
    description:
      'Quarried in the hills east of Rome and selected for its open, linear vein. The stone is honed to a matte, chalky surface that catches light without glare, then sealed with a breathable mineral wax.',
    application: 'Floors, hearths, plinths, bath cladding',
    swatch: ['#E6DAC6', '#C8B69B', '#A99478'],
    roughness: 0.58,
    metalness: 0.02,
    bumpScale: 0.09,
    specs: [
      { label: 'Density', value: '2,450 kg/m³' },
      { label: 'Absorption', value: '1.8%' },
      { label: 'Reaction to fire', value: 'Class A1' },
      { label: 'Slip resistance', value: 'R9 · Dry' },
    ],
  },
  {
    id: 'oak',
    index: 'M—02',
    name: 'Charred Shou Sugi Ban Oak',
    shortName: 'Charred Oak',
    origin: 'Kyoto, Japan',
    finish: 'Yakisugi · Brushed & oiled',
    composition: 'Quarter-sawn European oak, 22mm',
    character: 'Carbonised, warm, graphic',
    description:
      'Each board is charred by hand over a cedar-wood fire, then brushed to reveal the deep grain and sealed with a penetrating oil. The result is an alligator-skin surface that is naturally resistant to fire, pests and time.',
    application: 'Wall panelling, joinery, doors, screens',
    swatch: ['#3F332B', '#251E19', '#5D4B3D'],
    roughness: 0.78,
    metalness: 0.04,
    bumpScale: 0.16,
    specs: [
      { label: 'Density', value: '740 kg/m³' },
      { label: 'Char depth', value: '2–4 mm' },
      { label: 'Reaction to fire', value: 'Class B-s1' },
      { label: 'Finish', value: 'Hardwax oil' },
    ],
  },
  {
    id: 'linen',
    index: 'M—03',
    name: 'Raw Belgian Linen',
    shortName: 'Raw Linen',
    origin: 'Kortrijk, Flanders',
    finish: 'Loom-state · Washed',
    composition: '100% Belgian flax, 340 gsm',
    character: 'Tactile, matte, breathable',
    description:
      'Woven on traditional shuttle looms from long-staple Belgian flax and washed without softeners, preserving the irregular slubs and dry hand of the cloth. It softens with every year of use.',
    application: 'Drapery, upholstery, bed linen, lamp shades',
    swatch: ['#D3C5B0', '#B7A48B', '#E9DFCE'],
    roughness: 0.94,
    metalness: 0.0,
    bumpScale: 0.22,
    specs: [
      { label: 'Weight', value: '340 g/m²' },
      { label: 'Abrasion', value: '28,000 Martindale' },
      { label: 'Composition', value: '100% Flax' },
      { label: 'Care', value: 'Cold wash · Air dry' },
    ],
  },
  {
    id: 'brass',
    index: 'M—04',
    name: 'Unlacquered Satin Brass',
    shortName: 'Satin Brass',
    origin: 'Jaipur, India',
    finish: 'Hand-spun · Satin brushed',
    composition: 'CuZn37 brass, 1.5mm sheet',
    character: 'Warm, reflective, evolving',
    description:
      'Spun by hand and finished with a fine directional brush, this unlacquered brass is left to develop a living patina. Fingerprints and air slowly deepen its champagne hue into a burnished bronze over decades.',
    application: 'Lighting, hardware, furniture inlay, screens',
    swatch: ['#CBA76E', '#B89768', '#8F7047'],
    roughness: 0.27,
    metalness: 0.96,
    bumpScale: 0.035,
    specs: [
      { label: 'Alloy', value: 'CuZn37' },
      { label: 'Thickness', value: '1.5 mm' },
      { label: 'Finish', value: '320 grit satin' },
      { label: 'Patina', value: 'Living · Unlacquered' },
    ],
  },
  {
    id: 'plaster',
    index: 'M—05',
    name: 'Limewash Plaster',
    shortName: 'Limewash',
    origin: 'Marche, Italy',
    finish: 'Three-coat · Hand-trowelled',
    composition: 'Aged slaked lime, marble dust',
    character: 'Cloudlike, breathable, luminous',
    description:
      'An ancient finish made from aged lime putty and fine marble dust, applied in three translucent passes with a steel trowel. Its cloudy movement is never repeated twice and it lends walls a soft, ambient luminosity.',
    application: 'Walls, ceilings, niches, fireplace surrounds',
    swatch: ['#EAE3D6', '#D9D0C2', '#C2B6A5'],
    roughness: 0.86,
    metalness: 0.0,
    bumpScale: 0.07,
    specs: [
      { label: 'Build-up', value: '3 coats · 2.5mm' },
      { label: 'Vapour', value: 'Breathable' },
      { label: 'Finish', value: 'Matte · Trowel wax' },
      { label: 'Reaction to fire', value: 'Class A1' },
    ],
  },
];

export const getMaterial = (id: MaterialId) => materials.find((m) => m.id === id)!;
