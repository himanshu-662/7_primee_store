export interface ProductImageSlide {
  url: string;
  label: string;
  viewMode: 'hero' | 'angle' | 'detail' | 'lifestyle';
}

export interface ProductRecord {
  id: string;
  sku: string;
  brand: string;
  name: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  isNew?: boolean;
  isBestSeller?: boolean;
  badge?: string;
  tagline: string;
  description: string;
  devices: string[];
  swatches: { name: string; hex: string }[];
  specs: { label: string; value: string }[];
  visualType: string;
  images?: ProductImageSlide[];
  highlights?: string[];
  inTheBox?: string[];
  warranty?: string;
  manufacturer?: string;
}

const VISUAL_TO_IMAGE: Record<string, string> = {
  'case-aramid': '/images/case-aramid.jpg',
  'case-clear': '/images/case-aramid.jpg',
  'charger-65w': '/images/charger-65w.jpg',
  'charger-30w': '/images/charger-65w.jpg',
  'powerbank-qi2': '/images/powerbank-qi2.jpg',
  'powerbank-20k': '/images/powerbank-qi2.jpg',
  'cable-240w': '/images/cable-240w.jpg',
  'cable-90deg': '/images/cable-240w.jpg',
  'mount-desk': '/images/mount-desk.jpg',
  'mount-car': '/images/mount-desk.jpg',
  'screen-armor': '/images/case-aramid.jpg',
  'audio-dac': '/images/audio-dac.jpg',
};

export function enrichProductDetails(p: ProductRecord): ProductRecord {
  const primaryImg = VISUAL_TO_IMAGE[p.visualType] || '/images/case-aramid.jpg';
  const secondaryImg =
    p.category === 'Cases'
      ? '/images/mount-desk.jpg'
      : p.category === 'Chargers'
      ? '/images/cable-240w.jpg'
      : p.category === 'Power'
      ? '/images/charger-65w.jpg'
      : p.category === 'Cables'
      ? '/images/powerbank-qi2.jpg'
      : p.category === 'Mounts'
      ? '/images/case-aramid.jpg'
      : '/images/cable-240w.jpg';

  const images: ProductImageSlide[] =
    p.images && p.images.length > 0
      ? p.images
      : [
          { url: primaryImg, label: 'Studio Front View', viewMode: 'hero' },
          { url: primaryImg, label: 'Close-Up Material & Finish', viewMode: 'detail' },
          { url: secondaryImg, label: 'Desk & Daily Setup', viewMode: 'lifestyle' },
          { url: primaryImg, label: 'Angled Profile & Ports', viewMode: 'angle' },
        ];

  const highlights: string[] =
    p.highlights && p.highlights.length > 0
      ? p.highlights
      : [
          p.tagline,
          ...p.specs.slice(0, 3).map((s) => `${s.label}: ${s.value}`),
          `Compatible with ${p.devices.join(', ')}`,
        ];

  const inTheBox: string[] =
    p.inTheBox && p.inTheBox.length > 0
      ? p.inTheBox
      : [
          `1 × ${p.name}`,
          '1 × Quick-Start & Compatibility Guide',
          '1 × 24-Month Replacement Warranty Card',
        ];

  return {
    ...p,
    images,
    highlights,
    inTheBox,
    warranty: p.warranty || '24 Months 7 primee Replacement Warranty',
    manufacturer: p.manufacturer || '7 primee Hardware Labs, Bengaluru',
  };
}

export const SEED_PRODUCTS: ProductRecord[] = [
  {
    id: 'maglock-aramid-case',
    sku: '7P-CS-600',
    brand: '7 primee Armor',
    name: 'MagLock 600D Aramid Case',
    category: 'Cases',
    price: 1999,
    compareAtPrice: 2499,
    rating: 4.9,
    reviewCount: 418,
    inStock: true,
    isBestSeller: true,
    badge: 'Best Seller',
    tagline: '0.9mm woven aramid shell with N52 magnets',
    description:
      'Molded from 600D aramid fiber so it grips well without adding bulk. An internal N52 magnet ring locks onto Qi2 chargers and car mounts, while a CNC-machined aluminum rim keeps camera lenses off flat tables.',
    devices: ['iPhone 16 / 15', 'Galaxy S25 / S24'],
    swatches: [
      { name: 'Carbon Weave', hex: '#1E1F22' },
      { name: 'Slate Cobalt', hex: '#28456C' },
      { name: 'Signal Orange', hex: '#D94E28' },
    ],
    specs: [
      { label: 'Material', value: '600D Aramid + Anodized Alloy' },
      { label: 'Thickness', value: '0.9 mm' },
      { label: 'Magnet Pull', value: '18N N52 Array' },
      { label: 'Weight', value: '21 g' },
    ],
    visualType: 'case-aramid',
  },
  {
    id: 'gan-65w-pocket-brick',
    sku: '7P-CH-065',
    brand: '7 primee Power',
    name: '65W GaN Dual-Port Pocket Brick',
    category: 'Chargers',
    price: 1799,
    compareAtPrice: 2299,
    rating: 4.8,
    reviewCount: 312,
    inStock: true,
    isBestSeller: true,
    badge: 'Flagship',
    tagline: 'Two USB-C ports, folding prongs, laptop-grade output',
    description:
      'Replaces both your laptop brick and phone charger. Gallium nitride switching keeps surface temperatures low even at full 65W load, and folding prongs slip flat into a jacket pocket.',
    devices: ['USB-C Universal', 'iPhone 16 / 15', 'Galaxy S25 / S24', 'Pixel 9'],
    swatches: [
      { name: 'Matte Graphite', hex: '#232428' },
      { name: 'Chalk White', hex: '#E8E6E0' },
    ],
    specs: [
      { label: 'Max Output', value: '65W PD 3.0 + PPS' },
      { label: 'Ports', value: '2x USB-C (45W + 20W split)' },
      { label: 'Footprint', value: '48 x 48 x 30 mm' },
      { label: 'Weight', value: '108 g' },
    ],
    visualType: 'charger-65w',
  },
  {
    id: 'qi2-10k-power-bank',
    sku: '7P-PB-10K',
    brand: '7 primee Power',
    name: '10K Qi2 Magnetic Power Bank',
    category: 'Power Banks',
    price: 2499,
    compareAtPrice: 2999,
    rating: 4.9,
    reviewCount: 276,
    inStock: true,
    isNew: true,
    badge: 'New',
    tagline: '15W Qi2 snap-on wireless + 30W wired USB-C',
    description:
      'Snaps cleanly to the back of your phone with zero overhang on camera bumps. Delivers 15W certified Qi2 wireless charging on the go, or plug into the bottom USB-C port for 30W fast wired top-ups.',
    devices: ['iPhone 16 / 15', 'Pixel 9', 'USB-C Universal'],
    swatches: [
      { name: 'Space Titanium', hex: '#4B4E54' },
      { name: 'Obsidian', hex: '#18181B' },
      { name: 'Sandstone', hex: '#C7BFB1' },
    ],
    specs: [
      { label: 'Capacity', value: '10,000 mAh / 38.5 Wh' },
      { label: 'Wireless', value: '15W Qi2 Certified' },
      { label: 'Wired USB-C', value: '30W In / Out' },
      { label: 'Chassis', value: 'Bead-blasted Aluminum + Silicone' },
    ],
    visualType: 'powerbank-qi2',
  },
  {
    id: 'kevlar-240w-cable',
    sku: '7P-CB-240',
    brand: '7 primee Link',
    name: '240W Aramid-Braided USB-C Cable (2m)',
    category: 'Cables',
    price: 699,
    compareAtPrice: 999,
    rating: 4.8,
    reviewCount: 540,
    inStock: true,
    isBestSeller: true,
    tagline: 'E-marker chip, alloy collars, 30,000-bend rated',
    description:
      'Built for people tired of frayed rubber cables. Tightly woven double-braided jacket resists tangles, while extended strain-relief boots protect the neck where cables usually fail.',
    devices: ['USB-C Universal', 'iPhone 16 / 15', 'Galaxy S25 / S24', 'Pixel 9'],
    swatches: [
      { name: 'Carbon Black', hex: '#1B1C1E' },
      { name: 'Signal Orange', hex: '#E84A27' },
      { name: 'Ash Grey', hex: '#7A7D82' },
    ],
    specs: [
      { label: 'Power Rating', value: '240W USB-C PD 3.1' },
      { label: 'Length', value: '2.0 meters' },
      { label: 'Data Speed', value: '480 Mbps (USB 2.0)' },
      { label: 'Bend Test', value: '30,000+ cycles' },
    ],
    visualType: 'cable-240w',
  },
  {
    id: 'sapphire-9h-armor',
    sku: '7P-SP-009',
    brand: '7 primee Armor',
    name: 'Sapphire-Coated 9H Screen Armor (2-Pack)',
    category: 'Screen Protectors',
    price: 899,
    rating: 4.7,
    reviewCount: 194,
    inStock: true,
    tagline: 'Pull-tab dust-free applicator included',
    description:
      'Drop your phone into the alignment tray, pull the dust-strip, and press down. You get a bubble-free edge-to-edge seal in ten seconds with an oleophobic finish that wipes clean.',
    devices: ['iPhone 16 / 15', 'Galaxy S25 / S24', 'Pixel 9'],
    swatches: [{ name: 'Optical Clear', hex: '#DDE5ED' }],
    specs: [
      { label: 'Hardness', value: '9H Aluminosilicate + Sapphire Coat' },
      { label: 'Thickness', value: '0.33 mm' },
      { label: 'In the Box', value: '2x Glass + Auto-Align Tray' },
      { label: 'Compatibility', value: 'Case-friendly 0.4mm inset' },
    ],
    visualType: 'screen-armor',
  },
  {
    id: 'zero-wobble-car-mount',
    sku: '7P-MT-CAR',
    brand: '7 primee Mount',
    name: 'Zero-Wobble MagSafe Car Vent Mount',
    category: 'Mounts & Stands',
    price: 1299,
    rating: 4.8,
    reviewCount: 229,
    inStock: true,
    tagline: 'Steel hook clamp that locks onto any vent blade',
    description:
      'Spring clips slip off on rough roads. Our threaded steel hook grabs the back of the vent louver and locks tight, holding your phone steady over potholes and speed bumps.',
    devices: ['iPhone 16 / 15', 'Galaxy S25 / S24'],
    swatches: [
      { name: 'Anodized Black', hex: '#1C1D20' },
      { name: 'Gunmetal', hex: '#52565E' },
    ],
    specs: [
      { label: 'Clamp Type', value: 'Threaded Steel Vent Hook' },
      { label: 'Rotation', value: '360° Tension Ball Joint' },
      { label: 'Magnet Array', value: '20N Dual-Ring N52' },
      { label: 'Contact Pad', value: 'Soft-touch Silicone' },
    ],
    visualType: 'mount-car',
  },
  {
    id: 'alloy-desk-dock',
    sku: '7P-MT-DSK',
    brand: '7 primee Mount',
    name: 'Alloy Desk Dock (Qi2 15W)',
    category: 'Mounts & Stands',
    price: 2999,
    rating: 4.9,
    reviewCount: 163,
    inStock: true,
    isNew: true,
    badge: 'Staff Pick',
    tagline: '420g weighted zinc base for one-handed undocking',
    description:
      'Lift your phone off the charger without dragging the stand across your desk. The 420g weighted base stays planted on micro-suction feet, and the puck tilts up to 60 degrees for StandBy mode.',
    devices: ['iPhone 16 / 15', 'Pixel 9'],
    swatches: [
      { name: 'Raw Titanium', hex: '#8A8D93' },
      { name: 'Matte Black', hex: '#1B1C1E' },
    ],
    specs: [
      { label: 'Charging', value: '15W Qi2 Magnetic' },
      { label: 'Base Weight', value: '420 g Die-Cast Zinc' },
      { label: 'Tilt Range', value: '0° to 60° Stepless' },
      { label: 'Cable', value: '1.5m Braided USB-C Included' },
    ],
    visualType: 'mount-desk',
  },
  {
    id: 'mini-30w-gan-cube',
    sku: '7P-CH-030',
    brand: '7 primee Power',
    name: '30W Mini GaN Travel Cube',
    category: 'Chargers',
    price: 999,
    rating: 4.7,
    reviewCount: 389,
    inStock: true,
    tagline: '31mm cube that hits 50% battery in 26 minutes',
    description:
      'Roughly the size of an old 5W cube, yet outputs a full 30W via USB-C PD and Samsung Super Fast Charging (PPS). Ideal for overnight bags and bedside outlets.',
    devices: ['USB-C Universal', 'iPhone 16 / 15', 'Galaxy S25 / S24', 'Pixel 9'],
    swatches: [
      { name: 'Chalk White', hex: '#EAE8E3' },
      { name: 'Carbon', hex: '#202124' },
      { name: 'Cobalt', hex: '#2563EB' },
    ],
    specs: [
      { label: 'Output', value: '30W USB-C PD 3.0 / PPS' },
      { label: 'Size', value: '31 x 31 x 32 mm' },
      { label: 'Weight', value: '42 g' },
      { label: 'Safety', value: 'Thermal + Surge Protection' },
    ],
    visualType: 'charger-30w',
  },
  {
    id: 'clearflex-impact-case',
    sku: '7P-CS-CLR',
    brand: '7 primee Armor',
    name: 'ClearFlex Impact Case',
    category: 'Cases',
    price: 1299,
    rating: 4.6,
    reviewCount: 281,
    inStock: true,
    tagline: 'UV-stabilized clear shell with 3m drop corners',
    description:
      'Made with Bayer UV-resistant polycarbonate so it stays clear instead of turning amber after three months. Recessed air pockets in all four corners absorb concrete impacts.',
    devices: ['iPhone 16 / 15', 'Galaxy S25 / S24', 'Pixel 9'],
    swatches: [
      { name: 'Crystal Clear', hex: '#D8E1E8' },
      { name: 'Smoke Tint', hex: '#4B5058' },
    ],
    specs: [
      { label: 'Drop Rating', value: '3.0 meters (MIL-STD-810G)' },
      { label: 'Buttons', value: 'Independent Tactile Alloy' },
      { label: 'Backplate', value: 'Anti-scratch Polycarbonate' },
      { label: 'MagSafe', value: 'Integrated 16N Ring' },
    ],
    visualType: 'case-clear',
  },
  {
    id: 'usbc-dac-earbuds',
    sku: '7P-AU-DAC',
    brand: '7 primee Audio',
    name: 'USB-C DAC Earbuds (Hi-Res)',
    category: 'Audio',
    price: 1499,
    compareAtPrice: 1999,
    rating: 4.8,
    reviewCount: 147,
    inStock: true,
    isNew: true,
    tagline: 'Zero-latency wired audio with 32-bit DAC',
    description:
      'No battery to charge, no Bluetooth compression, and no audio lag during calls or games. An inline 32-bit/384kHz DAC drives 10mm dynamic drivers with clean vocal clarity.',
    devices: ['USB-C Universal', 'iPhone 16 / 15', 'Galaxy S25 / S24', 'Pixel 9'],
    swatches: [
      { name: 'Graphite', hex: '#26272B' },
      { name: 'Silver', hex: '#B4B8BF' },
    ],
    specs: [
      { label: 'DAC Chip', value: '32-bit / 384 kHz' },
      { label: 'Driver', value: '10 mm Dynamic' },
      { label: 'Mic', value: 'Inline MEMS + 3-Button Remote' },
      { label: 'Cable', value: '1.2 m Braided Anti-Tangle' },
    ],
    visualType: 'audio-dac',
  },
  {
    id: 'power-station-20k',
    sku: '7P-PB-20K',
    brand: '7 primee Power',
    name: '20K Laptop + Phone Power Station',
    category: 'Power Banks',
    price: 3999,
    compareAtPrice: 4999,
    rating: 4.9,
    reviewCount: 205,
    inStock: true,
    isBestSeller: true,
    badge: 'Pro',
    tagline: '100W single-port output with live OLED wattage screen',
    description:
      'Packs 74Wh (TSA carry-on safe) with a real-time OLED readout showing exact input/output watts and remaining minutes. Charges a MacBook Air and a phone simultaneously.',
    devices: ['USB-C Universal', 'iPhone 16 / 15', 'Galaxy S25 / S24', 'Pixel 9'],
    swatches: [
      { name: 'Matte Slate', hex: '#2D3036' },
      { name: 'Signal Orange', hex: '#D94E28' },
    ],
    specs: [
      { label: 'Capacity', value: '20,000 mAh / 74 Wh' },
      { label: 'Ports', value: '2x USB-C (100W + 30W) + 1x USB-A' },
      { label: 'Display', value: 'OLED Wattage & Runtime' },
      { label: 'Recharge Time', value: '55 mins (65W input)' },
    ],
    visualType: 'powerbank-20k',
  },
  {
    id: 'right-angle-gaming-cable',
    sku: '7P-CB-090',
    brand: '7 primee Link',
    name: 'Right-Angle Gaming USB-C Cable (1.5m)',
    category: 'Cables',
    price: 599,
    compareAtPrice: 899,
    rating: 4.7,
    reviewCount: 318,
    inStock: true,
    tagline: '90-degree low-profile plug stays out of your palm',
    description:
      'Designed for landscape gaming and streaming while plugged in. The flush 90-degree USB-C connector hugs the side of your phone and supports full 100W pass-through charging.',
    devices: ['USB-C Universal', 'iPhone 16 / 15', 'Galaxy S25 / S24', 'Pixel 9'],
    swatches: [
      { name: 'Stealth Black', hex: '#18181B' },
      { name: 'Signal Orange', hex: '#E84A27' },
    ],
    specs: [
      { label: 'Power Rating', value: '100W PD (5A / 20V)' },
      { label: 'Connector', value: '90° Low-Profile Aluminum' },
      { label: 'Length', value: '1.5 meters' },
      { label: 'Jacket', value: 'Soft-weave Nylon' },
    ],
    visualType: 'cable-90deg',
  },
];
