export type ProjectCategory =
  | 'Private Residences'
  | 'Penthouses'
  | 'Cultural & Hospitality'
  | 'Object Design';

export type AxonometricVariant = 'villa' | 'poolvilla' | 'penthouse' | 'pavilion' | 'object';

export interface AxonometricPalette {
  base: string;
  wall: string;
  floor: string;
  wood: string;
  accent: string;
  fabric: string;
  water?: string;
  glass?: string;
}

export interface Project {
  slug: string;
  index: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  location: string;
  area: string;
  areaUnit?: string;
  year: string;
  leadArchitect: string;
  heroImage: string;
  beforeImage: string;
  gallery: string[];
  intro: string;
  narrative: [string, string];
  quote: { text: string; author: string };
  details: { label: string; value: string }[];
  palette: { hex: string; name: string }[];
  materials: string[];
  spaces: { label: string; title: string; body: string }[];
  featured: boolean;
  axonometric: {
    variant: AxonometricVariant;
    palette: AxonometricPalette;
  };
}

export const categories: ('All' | ProjectCategory)[] = [
  'All',
  'Private Residences',
  'Penthouses',
  'Cultural & Hospitality',
  'Object Design',
];

export const projects: Project[] = [
  {
    slug: 'arched-house',
    index: '01',
    title: 'The Arched House',
    subtitle: 'A sunlit family estate composed around a sequence of travertine courts.',
    category: 'Private Residences',
    location: 'Alibaug, Maharashtra',
    area: '12,400',
    year: '2025',
    leadArchitect: 'Ar. Kabir Mehra',
    heroImage: '/images/final/arched-house.webp',
    beforeImage: '/images/final/arched-house-before.webp',
    gallery: ['/images/final/extra-stair-house.webp', '/images/final/extra-sage-salon.webp'],
    intro:
      'Set behind a screen of old mango trees, The Arched House unfolds as a slow procession from shade into light. Its rooms are arranged like pavilions around a central court, each one calibrated to the angle of the western sun.',
    narrative: [
      'The house began with a single instruction: make the light visible. We removed two storeys from the original brief and stretched the plan horizontally, allowing every principal room to open onto a planted court. Load-bearing arches in hand-cut travertine carry the structure with a quiet, almost monastic rhythm.',
      'Inside, a palette of lime-plastered walls, oiled teak and raw bouclé softens the geometry. Bespoke furniture was drawn at full scale in the studio and made within forty kilometres of the site, from the twelve-seat dining table to the recessed brass shelving in the library.',
    ],
    quote: {
      text: 'It is a house that teaches you how to sit still.',
      author: 'Architectural Digest India, November 2025',
    },
    details: [
      { label: 'Scope', value: 'Architecture, Interior Architecture, Bespoke Furniture' },
      { label: 'Status', value: 'Completed, 2025' },
      { label: 'Site Area', value: '1.4 Acres' },
      { label: 'Recognition', value: 'AD100 India, 2025' },
    ],
    palette: [
      { hex: '#D8C6B0', name: 'Travertine' },
      { hex: '#B35F3A', name: 'Baked Terracotta' },
      { hex: '#E9E2D5', name: 'Limewash' },
      { hex: '#9A7A50', name: 'Oiled Teak' },
      { hex: '#2A2622', name: 'Charred Oak' },
    ],
    materials: ['Honed travertine', 'Limewash plaster', 'Oiled teak', 'Raw bouclé', 'Unlacquered brass'],
    spaces: [
      {
        label: 'Arrival Court',
        title: 'A threshold written in shadow',
        body: 'A deep verandah and a single frangipani tree slow the pace before one ever reaches the front door.',
      },
      {
        label: 'The Long Room',
        title: 'One room, three seasons',
        body: 'Sliding teak screens allow the living pavilion to transform from an intimate salon into an open-air verandah.',
      },
    ],
    featured: true,
    axonometric: {
      variant: 'villa',
      palette: {
        base: '#E7DDCC',
        wall: '#EDE6DA',
        floor: '#D6C5AD',
        wood: '#9A6A3E',
        accent: '#B89768',
        fabric: '#D9C9B4',
        water: '#79999A',
      },
    },
  },
  {
    slug: 'villa-aurelia',
    index: '02',
    title: 'Villa Aurelia',
    subtitle: 'A cliffside villa where the Arabian Sea is framed like a living canvas.',
    category: 'Private Residences',
    location: 'Assagao, Goa',
    area: '18,600',
    year: '2024',
    leadArchitect: 'Ar. Kabir Mehra',
    heroImage: '/images/final/villa-aurelia.webp',
    beforeImage: '/images/final/villa-aurelia-before.webp',
    gallery: ['/images/final/extra-sage-salon.webp', '/images/final/extra-sienna-suite.webp'],
    intro:
      'Perched above a laterite headland, Villa Aurelia is a sequence of low, horizontal planes that defer to the horizon. Every room is oriented toward the sea, yet none announces it all at once.',
    narrative: [
      'We worked with the existing topography rather than against it, stepping the villa down the slope in four terraces. Local laterite, quarried within the district, forms the plinths and garden walls, while slim teak fins filter the harsh afternoon glare into a soft, dappled interior.',
      'The interiors take their cue from the sea without imitating it: chalky limestone floors, indigo glazed tiles, pale linens and a curated collection of mid-century Indian furniture. A 22-metre infinity edge pool appears to dissolve into the horizon.',
    ],
    quote: {
      text: 'A masterclass in restraint, where the view is the only ornament required.',
      author: 'Wallpaper* India, March 2024',
    },
    details: [
      { label: 'Scope', value: 'Architecture, Interiors, Landscape Coordination' },
      { label: 'Status', value: 'Completed, 2024' },
      { label: 'Site Area', value: '0.9 Acres' },
      { label: 'Recognition', value: 'Wallpaper* Design Awards Shortlist' },
    ],
    palette: [
      { hex: '#D0B28B', name: 'Laterite' },
      { hex: '#8FA7B1', name: 'Sea Mist' },
      { hex: '#F0EADF', name: 'Chalk Limestone' },
      { hex: '#5B3B28', name: 'Burnt Teak' },
      { hex: '#33506A', name: 'Indigo Glaze' },
    ],
    materials: ['Laterite stone', 'Chalk limestone', 'Burnt teak', 'Indigo ceramic', 'Belgian linen'],
    spaces: [
      {
        label: 'The Belvedere',
        title: 'A room made for the horizon',
        body: 'The double-height living pavilion opens on two sides, capturing cross-breezes and an uninterrupted band of sea.',
      },
      {
        label: 'Pool Terrace',
        title: 'Water meeting water',
        body: 'A cantilevered deck of local stone extends over the slope, its infinity edge merging with the Arabian Sea.',
      },
    ],
    featured: false,
    axonometric: {
      variant: 'poolvilla',
      palette: {
        base: '#DCCDB5',
        wall: '#F1ECE2',
        floor: '#E2D6C2',
        wood: '#99704A',
        accent: '#B89768',
        fabric: '#D8D8D2',
        water: '#6E9FA6',
      },
    },
  },
  {
    slug: 'girgaon-sky-residence',
    index: '03',
    title: 'Girgaon Sky Residence',
    subtitle: "A collector's penthouse suspended between the city and the monsoon sky.",
    category: 'Penthouses',
    location: 'Girgaon, Mumbai',
    area: '9,800',
    year: '2025',
    leadArchitect: 'Ar. Ira Sethna',
    heroImage: '/images/final/girgaon-sky.webp',
    beforeImage: '/images/final/girgaon-sky-before.webp',
    gallery: ['/images/final/extra-moody-lounge.webp', '/images/final/extra-sienna-suite.webp'],
    intro:
      'Forty-two metres above the city, this penthouse was reimagined as a single flowing gallery for a family of discerning collectors. The plan was opened up, the ceilings lifted, and the sea brought in.',
    narrative: [
      'Our first move was subtractive: removing three bedrooms and a warren of service corridors to create a 26-metre living gallery along the western edge. A rhythm of slim bronze columns frames the view, borrowing from the city\u2019s own art-deco verandahs.',
      'Materials are grounding and tactile \u2014 a fireplace wall in flamed granite, wide-plank chestnut flooring, and upholstery in saddle leather and raw silk. Integrated lighting is entirely concealed, washing walls and art in a warm 2700K glow.',
    ],
    quote: {
      text: 'An apartment that behaves like a private gallery, yet feels unmistakably like home.',
      author: 'Elle Decor India, August 2025',
    },
    details: [
      { label: 'Scope', value: 'Interior Architecture, Bespoke Joinery, Art Curation' },
      { label: 'Status', value: 'Completed, 2025' },
      { label: 'Building', value: '1972 Art-Deco Tower' },
      { label: 'Recognition', value: 'Elle Decor International Design Awards' },
    ],
    palette: [
      { hex: '#7C6F66', name: 'Flamed Granite' },
      { hex: '#8E5A35', name: 'Chestnut' },
      { hex: '#C3A27C', name: 'Saddle Leather' },
      { hex: '#E8E2D7', name: 'Gallery White' },
      { hex: '#A58962', name: 'Aged Bronze' },
    ],
    materials: ['Flamed granite', 'Chestnut wide plank', 'Saddle leather', 'Brushed bronze', 'Raw silk'],
    spaces: [
      {
        label: 'The Gallery',
        title: 'Twenty-six metres of light',
        body: 'A column-free living and dining expanse framed by bronze portals and a wall of monsoon-facing glass.',
      },
      {
        label: 'The Study',
        title: 'A room for collecting thoughts',
        body: 'Book-matched walnut panels conceal a bar, a library and a hidden guest suite behind a single pivot door.',
      },
    ],
    featured: true,
    axonometric: {
      variant: 'penthouse',
      palette: {
        base: '#D9D0C3',
        wall: '#ECE7DD',
        floor: '#9E8D7B',
        wood: '#8E5A35',
        accent: '#C3A27C',
        fabric: '#B8B0A8',
        glass: '#8AA3AD',
      },
    },
  },
  {
    slug: 'worli-waterline-penthouse',
    index: '04',
    title: 'Worli Waterline Penthouse',
    subtitle: 'An open-plan eyrie with a cantilevered living pavilion above the bay.',
    category: 'Penthouses',
    location: 'Worli, Mumbai',
    area: '7,200',
    year: '2023',
    leadArchitect: 'Ar. Ira Sethna',
    heroImage: '/images/final/worli-waterline.webp',
    beforeImage: '/images/final/worli-waterline-before.webp',
    gallery: ['/images/final/extra-stair-house.webp', '/images/final/extra-brass-lamp.webp'],
    intro:
      'Designed for a young family who entertain often, the Waterline Penthouse balances the precision of a modern pavilion with the warmth of a much-loved home. Its palette is a study in honest materials.',
    narrative: [
      'The apartment\u2019s centre of gravity is the living pavilion: a generous, light-filled room anchored by a honed limestone hearth and a custom oak wall that spans the entire eastern elevation. Sliding glass doors disappear into the pockets, erasing the line between inside and terrace.',
      'Bespoke pieces in blackened steel and saddle leather were detailed to withstand the salt air, while layered lighting \u2014 from sculpted alabaster sconces to a single brass pendant \u2014 choreographs the transition from day to evening.',
    ],
    quote: {
      text: 'The rare penthouse that prioritises ease over spectacle.',
      author: 'Architectural Digest India, June 2023',
    },
    details: [
      { label: 'Scope', value: 'Interior Architecture, Furniture, Lighting Design' },
      { label: 'Status', value: 'Completed, 2023' },
      { label: 'Building', value: '34th Floor Duplex' },
      { label: 'Recognition', value: 'Trends Excellence Awards, Best Residence' },
    ],
    palette: [
      { hex: '#A98B6F', name: 'White Oak' },
      { hex: '#C7C1B7', name: 'Limestone' },
      { hex: '#1E1C1A', name: 'Blackened Steel' },
      { hex: '#E8E4DB', name: 'Bouclé' },
      { hex: '#B89768', name: 'Satin Brass' },
    ],
    materials: ['Honed limestone', 'White oak', 'Blackened steel', 'Satin brass', 'Wool bouclé'],
    spaces: [
      {
        label: 'Living Pavilion',
        title: 'A room that opens to the sky',
        body: 'Full-height sliding doors and a floating limestone hearth define a living space that expands onto the terrace.',
      },
      {
        label: 'Kitchen & Bar',
        title: 'The social heart',
        body: 'A monolithic island in veined stone becomes the gathering point, backed by a wall of warm oak cabinetry.',
      },
    ],
    featured: false,
    axonometric: {
      variant: 'penthouse',
      palette: {
        base: '#DDD2C2',
        wall: '#EFEAE1',
        floor: '#B49A7D',
        wood: '#A98B6F',
        accent: '#B89768',
        fabric: '#D6CFC3',
        glass: '#7C98A1',
      },
    },
  },
  {
    slug: 'glass-pavilions',
    index: '05',
    title: 'The Glass Pavilions',
    subtitle: 'A desert sanctuary of raw earth, glass volumes and impossibly clear night skies.',
    category: 'Cultural & Hospitality',
    location: 'Jaisalmer, Rajasthan',
    area: '28,500',
    year: '2026',
    leadArchitect: 'Ar. Kabir Mehra',
    heroImage: '/images/final/connaught-salon.webp',
    beforeImage: '/images/final/connaught-salon-before.webp',
    gallery: ['/images/final/extra-desert-resort.webp', '/images/final/extra-moody-lounge.webp'],
    intro:
      'On the edge of the Thar Desert, The Glass Pavilions is a six-suite retreat where guest rooms are conceived as transparent jewellery boxes set against the ochre earth.',
    narrative: [
      'We drew from the region\u2019s stepped wells and summer pavilions, but stripped the language to its essentials: earth walls, deep overhangs and frameless glass volumes that appear to float above the sand. Rammed-earth walls, built from soil excavated on site, provide thermal mass; the glass rooms offer a cinematic connection to the desert.',
      'Interiors are deliberately spare: a low platform bed in salvaged teak, raw silk rugs, hand-thrown ceramics and a single sculptural pendant. At dusk, concealed cove lighting turns each pavilion into a lantern against the violet desert sky.',
    ],
    quote: {
      text: 'A building that makes the desert feel like an event.',
      author: 'Dezeen, February 2026',
    },
    details: [
      { label: 'Scope', value: 'Architecture, Interiors, Furniture, Wayfinding' },
      { label: 'Status', value: 'Completed, 2026' },
      { label: 'Keys', value: '6 Suites & Wellness Pavilion' },
      { label: 'Recognition', value: 'Dezeen Awards Longlist, Hospitality' },
    ],
    palette: [
      { hex: '#C49A6C', name: 'Rammed Earth' },
      { hex: '#93AFAF', name: 'Low-Iron Glass' },
      { hex: '#E8DCC8', name: 'Desert Sand' },
      { hex: '#7A4A2E', name: 'Salvaged Teak' },
      { hex: '#5A3B55', name: 'Dusk Violet' },
    ],
    materials: ['Rammed earth', 'Low-iron glass', 'Salvaged teak', 'Raw silk', 'Hand-thrown ceramic'],
    spaces: [
      {
        label: 'The Lantern Suite',
        title: 'Sleeping inside a vitrine',
        body: 'A glass-walled sleeping volume floats above a private sand court, with an earth-clad bathroom hidden behind.',
      },
      {
        label: 'The Stepwell Court',
        title: 'A contemporary baori',
        body: 'A shaded, descending court of rammed earth and water gathers guests at the coolest hour of the day.',
      },
    ],
    featured: false,
    axonometric: {
      variant: 'pavilion',
      palette: {
        base: '#C99F72',
        wall: '#E7D8C2',
        floor: '#D2B48F',
        wood: '#7A4A2E',
        accent: '#B89768',
        fabric: '#E6DBC8',
        water: '#6E9C9C',
        glass: '#9BB8B9',
      },
    },
  },
  {
    slug: 'noor-bagh-retreat',
    index: '06',
    title: 'Noor Bagh Retreat',
    subtitle: 'A palace garden reimagined as a fourteen-key sanctuary at the edge of Udaipur.',
    category: 'Cultural & Hospitality',
    location: 'Udaipur, Rajasthan',
    area: '34,000',
    year: '2026',
    leadArchitect: 'Ar. Kabir Mehra',
    heroImage: '/images/final/noor-bagh.webp',
    beforeImage: '/images/final/noor-bagh-before.webp',
    gallery: ['/images/final/extra-desert-resort.webp', '/images/final/extra-sage-salon.webp'],
    intro:
      'Noor Bagh occupies the grounds of a former nobleman\u2019s garden on the western shore of Lake Pichola. Our commission was to transform a modest heritage guesthouse into a fourteen-key retreat of uncommon serenity.',
    narrative: [
      'We restored the original stone water channels and replanted the garden according to archival planting plans, then inserted a series of quiet, limestone-clad pavilions that sit lightly among the trees. Every suite opens onto its own walled garden or a private plunge pool.',
      'In the interiors, Rajasthani craft meets contemporary restraint: hand-carved jali screens filter the morning sun, while floors of Kota stone and walls of limewash create a cool, luminous envelope. Brass lighting, locally cast, glows like lanterns at dusk.',
    ],
    quote: {
      text: 'A retreat of extraordinary poise, where every threshold feels like a small ceremony.',
      author: 'Monocle, Travel Top 50, 2026',
    },
    details: [
      { label: 'Scope', value: 'Adaptive Reuse, Interiors, Landscape, F&B Concepts' },
      { label: 'Status', value: 'Completed, 2026' },
      { label: 'Keys', value: '14 Suites, Spa & Pavilion Restaurant' },
      { label: 'Recognition', value: 'Monocle Travel Top 50' },
    ],
    palette: [
      { hex: '#D7C7B2', name: 'Udaipur Limestone' },
      { hex: '#C6A15B', name: 'Aged Brass' },
      { hex: '#3F5B4A', name: 'Garden Green' },
      { hex: '#7A5B4C', name: 'Kota Stone' },
      { hex: '#66658C', name: 'Dusk Sky' },
    ],
    materials: ['Udaipur limestone', 'Kota stone', 'Hand-carved jali', 'Aged brass', 'Limewash plaster'],
    spaces: [
      {
        label: 'The Garden Arrival',
        title: 'A fragrance before a facade',
        body: 'Guests arrive through a sequence of walled gardens, guided by water channels and the scent of frangipani.',
      },
      {
        label: 'The Pavilion Suites',
        title: 'Each room a private courtyard',
        body: 'Fourteen suites are oriented around planted courts, with deep verandahs and plunge pools screened by jali.',
      },
    ],
    featured: true,
    axonometric: {
      variant: 'pavilion',
      palette: {
        base: '#D8C8B3',
        wall: '#EFE7D9',
        floor: '#C7B39A',
        wood: '#7A5B4C',
        accent: '#C6A15B',
        fabric: '#D9D0C0',
        water: '#5F7E8E',
        glass: '#94AAB1',
      },
    },
  },
  {
    slug: 'solis-pendant-collection',
    index: '07',
    title: 'Solis Pendant Collection',
    subtitle: 'A family of hand-spun brass shades, shaped by the hour the sun forgets to set.',
    category: 'Object Design',
    location: 'Mumbai / Milan',
    area: '4,800',
    areaUnit: 'Sq. Ft. Atelier',
    year: '2025',
    leadArchitect: 'Ar. Ira Sethna',
    heroImage: '/images/final/solis-pendants.webp',
    beforeImage: '/images/final/solis-pendants-before.webp',
    gallery: ['/images/final/extra-brass-lamp.webp', '/images/final/extra-moody-lounge.webp'],
    intro:
      'The Solis Collection began as a single sketch of a dome \u2014 the moment when a setting sun slips behind a horizon. Developed over eighteen months in our Mumbai atelier, each pendant is hand-spun, patinated and finished by a team of fourth-generation metalsmiths.',
    narrative: [
      'Solis comprises five shades, from the intimate 18cm wall light to the 82cm grand dome. Each form is derived from the same curve, rotated and stretched to alter the quality of light it throws. The interiors are lined in a hand-brushed aluminium to maximise reflection, while the exterior develops a living patina over time.',
      'The collection was first presented at Salone del Mobile in a darkened room where the pendants were lowered at dusk, illuminating a single travertine plinth. It is now part of the permanent collection of the National Gallery of Modern Art, New Delhi.',
    ],
    quote: {
      text: 'Lighting that feels less like an object and more like a captured hour.',
      author: 'Wallpaper* Milan Edit, 2025',
    },
    details: [
      { label: 'Scope', value: 'Product Design, Prototyping, Art Direction' },
      { label: 'Status', value: 'Limited Edition of 24 per finish' },
      { label: 'Materials', value: 'Hand-spun brass, brushed aluminium' },
      { label: 'Recognition', value: 'Salone del Mobile, SaloneSatellite Selection' },
    ],
    palette: [
      { hex: '#B89768', name: 'Raw Brass' },
      { hex: '#7F5D3A', name: 'Aged Patina' },
      { hex: '#26221E', name: 'Smoked Espresso' },
      { hex: '#E8DFD0', name: 'Warm Glow' },
      { hex: '#9B7E56', name: 'Brushed Bronze' },
    ],
    materials: ['Hand-spun brass', 'Brushed aluminium', 'Aged patina', 'Travertine plinth'],
    spaces: [
      {
        label: 'The Grand Dome',
        title: '82 centimetres of quiet theatre',
        body: 'Designed for double-height dining rooms and hotel lobbies, throwing a wide, even pool of warm light.',
      },
      {
        label: 'The Horizon Sconce',
        title: 'A setting sun on the wall',
        body: 'A half-dome wall light that grazes plaster surfaces with a soft, indirect glow.',
      },
    ],
    featured: true,
    axonometric: {
      variant: 'object',
      palette: {
        base: '#E7DDCC',
        wall: '#2B2723',
        floor: '#D3C2A9',
        wood: '#7F5D3A',
        accent: '#C9A26B',
        fabric: '#DCD2C2',
      },
    },
  },
  {
    slug: 'the-fold-chair',
    index: '08',
    title: 'The Fold Chair',
    subtitle: 'A single continuous gesture in smoked oak and saddle leather, editioned in twelve.',
    category: 'Object Design',
    location: 'Mumbai / Milan',
    area: '1,800',
    areaUnit: 'Sq. Ft. Atelier',
    year: '2024',
    leadArchitect: 'Ar. Ira Sethna',
    heroImage: '/images/final/fold-chair.webp',
    beforeImage: '/images/final/fold-chair-before.webp',
    gallery: ['/images/final/extra-atelier-stool.webp', '/images/final/extra-brass-lamp.webp'],
    intro:
      'The Fold Chair is our most intimate exploration of form to date: a sculptural lounge chair shaped by a single, uninterrupted fold of saddle leather over a hand-shaped oak frame.',
    narrative: [
      'Beginning with full-scale maquettes in the studio, the chair went through seven iterations before the seat geometry was resolved. The shell is wet-formed over a carved mould, then hand-stitched and finished with a burnished edge that darkens with use.',
      'The smoked oak frame is joined with traditional mortise-and-tenon joints, pegged and left unvarnished so the timber can breathe. Each chair takes ninety hours to make and is numbered, signed and accompanied by a certificate of provenance.',
    ],
    quote: {
      text: 'A future collectible that already feels like an heirloom.',
      author: 'AD Pro, Design Objects, 2024',
    },
    details: [
      { label: 'Scope', value: 'Furniture Design, Material Research, Editioning' },
      { label: 'Status', value: 'Edition of 12, sold out' },
      { label: 'Materials', value: 'Smoked oak, vegetable-tanned saddle leather' },
      { label: 'Recognition', value: 'AD Pro Design Objects, 2024' },
    ],
    palette: [
      { hex: '#252424', name: 'Saddle Black' },
      { hex: '#9A6E45', name: 'Smoked Oak' },
      { hex: '#84A5A4', name: 'Atelier Teal' },
      { hex: '#D8C8B0', name: 'Linen' },
      { hex: '#B89768', name: 'Brass' },
    ],
    materials: ['Smoked oak', 'Saddle leather', 'Solid brass pins', 'Natural beeswax'],
    spaces: [
      {
        label: 'The Shell',
        title: 'Leather with a memory',
        body: 'A single 4.2mm hide is wet-formed over a carved mould and left to cure for fourteen days.',
      },
      {
        label: 'The Frame',
        title: 'Joinery as ornament',
        body: 'Exposed through-tenons and hand-cut pegs celebrate the craft of the maker rather than hiding it.',
      },
    ],
    featured: false,
    axonometric: {
      variant: 'object',
      palette: {
        base: '#D8D2C8',
        wall: '#1F2424',
        floor: '#B9B0A2',
        wood: '#9A6E45',
        accent: '#B89768',
        fabric: '#84A5A4',
      },
    },
  },
];

export const getProject = (slug?: string) => projects.find((p) => p.slug === slug);
export const featuredProjects = projects.filter((p) => p.featured);
export const getNextProject = (slug: string) => {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
};
