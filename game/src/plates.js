'use strict';
/* MOONMOTH ATLAS — twenty-five painted plates and their 240 misprints.
   A prop is [kind, x, y, size, colour]. A misprint is [propIndex, type, arg]:
   missing | extra | recolored(colour) | moved([dx,dy]) | resized(scale) | mirrored. */
const MISPRINT_TYPES = ['missing', 'recolored', 'moved', 'mirrored', 'resized', 'extra'];
const TYPE_LABEL = { missing: 'Missing', recolored: 'Recolored', moved: 'Moved',
  mirrored: 'Mirrored', resized: 'Resized', extra: 'Extra' };

const PLATES = [
{ name: 'The Observatory Roof', back: 'roof', bg: 'assets/plate01-observatory-roof-bg.jpg',
  sky: ['#141b3d', '#2e3a6e', '#7a5a8e'], ground: '#2b2340', ground2: '#1c1630', frame: '#cbbcf2',
  props: [
    ['moon', 96, 96, 0.85, '#ffe9b8'], ['telescope', 300, 400, 1.15, '#c98d3e'],
    ['chart', 470, 210, 1.0, '#f3e2bb'], ['owl', 492, 420, 0.95, '#8a5a2b'],
    ['globe', 140, 452, 1.0, '#2e7d7b'], ['comet', 392, 110, 1.0, '#aee9ec'],
    ['cat', 210, 506, 0.85, '#24183f'], ['books', 420, 492, 0.9, '#5b3a8e'],
    ['starlamp', 66, 300, 0.9, '#ffcf5c'], ['chair', 520, 500, 0.9, '#6b4226'],
    ['moth', 250, 180, 0.9, '#f2c14e'], ['crystal', 352, 512, 0.8, '#ff9ec7'],
    ['butterfly', 160, 220, 0.75, '#7fd4d9'], ['teapot', 452, 452, 0.7, '#2e7d7b'],
  ],
  diffs: [
    [5, 'missing'], [2, 'recolored', '#ffd3e4'], [1, 'mirrored'], [11, 'extra'],
    [4, 'moved', [-30, 10]], [3, 'resized', 1.3], [0, 'recolored', '#ffb3d1'],
    [8, 'missing'], [10, 'moved', [34, 22]],
  ] },
{ name: 'The Snowbound Station', back: 'station', bg: 'assets/plate02-snowbound-station-bg.jpg',
  sky: ['#24304f', '#4a5a8e', '#c9a0b8'], ground: '#dfe9f5', ground2: '#b9cbe4', frame: '#8a5a2b',
  props: [
    ['train', 287, 392, 1.25, '#b33a48'], ['tower', 92, 300, 1.1, '#6b4226'],
    ['snowman', 470, 452, 1.0, '#ffffff'], ['pine', 180, 330, 1.0, '#2c5a3a'],
    ['pine', 520, 320, 0.9, '#2c5a3a'], ['sign', 392, 300, 0.9, '#f3e2bb'],
    ['suitcase', 150, 500, 0.9, '#c98d3e'], ['gift', 330, 506, 0.85, '#d96f9e'],
    ['moon', 492, 92, 0.8, '#ffe9b8'], ['owl', 92, 150, 0.8, '#5b4570'],
    ['cat', 240, 512, 0.8, '#3a2450'], ['starlamp', 452, 210, 0.85, '#ffcf5c'],
    ['bench', 420, 512, 0.9, '#6b4226'], ['moth', 300, 170, 0.85, '#f2c14e'],
  ],
  diffs: [
    [2, 'missing'], [0, 'recolored', '#2e7d7b'], [5, 'mirrored'], [7, 'extra'],
    [6, 'moved', [36, -6]], [3, 'resized', 1.35], [1, 'recolored', '#5b3a8e'],
    [11, 'missing'], [13, 'moved', [-38, 26]], [8, 'resized', 0.72],
  ] },
{ name: 'The Clockwork Conservatory', back: 'dome', bg: 'assets/plate3-conservatory-bg.jpg',
  sky: ['#2e2158', '#5b3a7d', '#c96f4a'], ground: '#23402f', ground2: '#17301f', frame: '#e8c987',
  props: [
    ['moon', 452, 104, 1.0, '#ffe9b8'], ['gear', 128, 252, 1.0, '#c98d3e'],
    ['fountain', 287, 428, 1.0, '#a58cc4'], ['table', 456, 452, 1.0, '#6b4226'],
    ['flowers', 118, 380, 1.0, '#ff8fb8'], ['moth', 343, 212, 1.0, '#f2c14e'],
    ['teapot', 511, 434, 0.8, '#d96f9e'], ['plant', 66, 452, 1.0, '#3f7d4e'],
    ['crystal', 196, 486, 0.9, '#7fd4d9'], ['cat', 372, 500, 0.9, '#3a2450'],
    ['books', 428, 430, 0.9, '#b33a48'], ['butterfly', 238, 150, 0.8, '#ff9ec7'],
    ['can', 170, 512, 0.8, '#2e7d7b'], ['starlamp', 512, 262, 0.9, '#ffcf5c'],
    ['owl', 84, 150, 0.85, '#8a5a2b'], ['mushroom', 330, 516, 0.8, '#b33a48'],
  ],
  diffs: [
    [0, 'missing'], [4, 'recolored', '#8e6fd8'], [5, 'mirrored'], [6, 'extra'],
    [1, 'moved', [26, -18]], [2, 'resized', 0.78], [10, 'recolored', '#e0a83c'],
    [13, 'missing'], [9, 'mirrored'],
  ] },
{ name: 'The Coral Library', back: 'sea', bg: 'assets/plate04-coral-library-bg.jpg',
  sky: ['#0d3550', '#17617d', '#3fa8a0'], ground: '#0f4a52', ground2: '#09333d', frame: '#ffd9a8',
  props: [
    ['bookcase', 120, 360, 1.15, '#6b4226'], ['turtle', 330, 452, 1.1, '#3f9d6e'],
    ['coral', 480, 470, 1.1, '#ff8f7a'], ['fish', 250, 180, 0.95, '#f5a83d'],
    ['fish', 430, 140, 0.8, '#ff9ec7'], ['jellyfish', 520, 240, 0.95, '#c9a0ff'],
    ['shell', 220, 506, 0.9, '#ffd3e4'], ['pearl', 420, 512, 0.85, '#fff3d6'],
    ['anchor', 70, 500, 0.9, '#8a97a8'], ['books', 300, 330, 0.9, '#b33a48'],
    ['cat', 170, 500, 0.8, '#17301f'], ['starlamp', 360, 250, 0.85, '#ffcf5c'],
    ['moth', 150, 150, 0.8, '#aee9ec'], ['crystal', 500, 380, 0.8, '#7fd4d9'],
  ],
  diffs: [
    [5, 'missing'], [3, 'recolored', '#7fd4d9'], [1, 'mirrored'], [7, 'extra'],
    [4, 'moved', [-40, 30]], [2, 'resized', 0.74], [9, 'recolored', '#2e7d7b'],
    [11, 'missing'], [12, 'moved', [44, 18]], [6, 'resized', 1.4],
  ] },
{ name: 'The Desert Caravan Camp', back: 'desert', bg: 'assets/plate05-desert-caravan-bg.jpg',
  sky: ['#3a2450', '#a34a6e', '#f5a83d'], ground: '#e0a83c', ground2: '#c9853a', frame: '#ffe9b8',
  props: [
    ['tent', 150, 420, 1.15, '#b33a48'], ['camel', 400, 440, 1.15, '#c98d3e'],
    ['sun', 492, 110, 1.0, '#ffcf5c'], ['cactus', 80, 470, 1.0, '#2c7d4e'],
    ['palm', 520, 360, 1.05, '#2c7d4e'], ['jar', 280, 500, 0.9, '#8a5a2b'],
    ['rug', 330, 520, 1.0, '#5b3a8e'], ['pot', 220, 512, 0.8, '#d96f4a'],
    ['kite', 300, 150, 0.9, '#ff9ec7'], ['cat', 470, 516, 0.8, '#3a2450'],
    ['starlamp', 110, 250, 0.85, '#ffcf5c'], ['moth', 210, 200, 0.85, '#f2c14e'],
    ['crystal', 500, 500, 0.75, '#7fd4d9'], ['books', 360, 340, 0.8, '#2e7d7b'],
  ],
  diffs: [
    [8, 'missing'], [0, 'recolored', '#2e7d7b'], [1, 'mirrored'], [12, 'extra'],
    [5, 'moved', [38, -14]], [3, 'resized', 1.38], [2, 'recolored', '#ff8f7a'],
    [10, 'missing'], [11, 'moved', [-42, 30]],
  ] },
{ name: 'The Rainy Rooftop Garden', back: 'rain', bg: 'assets/plate06-rainy-rooftop-garden-bg.jpg',
  sky: ['#2b3350', '#54648e', '#9db4cc'], ground: '#3d4a5e', ground2: '#2b3648', frame: '#ffd9a8',
  props: [
    ['umbrella', 180, 330, 1.15, '#d96f9e'], ['flowers', 420, 440, 1.05, '#ffb3d1'],
    ['chimney', 500, 330, 1.0, '#8a4a3a'], ['shirt', 320, 220, 0.95, '#7fd4d9'],
    ['bird', 110, 180, 0.9, '#f5a83d'], ['can', 300, 500, 0.9, '#2e7d7b'],
    ['bucket', 480, 510, 0.85, '#c98d3e'], ['cat', 220, 506, 0.85, '#24183f'],
    ['plant', 90, 470, 1.0, '#3f7d4e'], ['kite', 460, 140, 0.85, '#ffcf5c'],
    ['moon', 90, 90, 0.75, '#e8eef7'], ['moth', 370, 300, 0.85, '#f2c14e'],
    ['mushroom', 150, 520, 0.8, '#b33a48'], ['teapot', 380, 512, 0.75, '#5b3a8e'],
  ],
  diffs: [
    [4, 'missing'], [0, 'recolored', '#5b3a8e'], [3, 'mirrored'], [12, 'extra'],
    [5, 'moved', [-36, -10]], [1, 'resized', 0.76], [9, 'recolored', '#ff8f7a'],
    [10, 'missing'], [11, 'moved', [40, 24]], [2, 'resized', 1.3],
  ] },
{ name: 'The Volcano Bakery', back: 'volcano', bg: 'assets/plate07-volcano-bakery-bg.jpg',
  sky: ['#33182e', '#7d3350', '#e07840'], ground: '#4a2c33', ground2: '#331d24', frame: '#ffcf5c',
  props: [
    ['house', 170, 420, 1.15, '#f3e2bb'], ['oven', 420, 450, 1.05, '#8a4a3a'],
    ['cupcake', 300, 500, 0.95, '#ff9ec7'], ['bread', 500, 500, 0.9, '#e0a83c'],
    ['wheat', 80, 480, 1.0, '#f2c14e'], ['pin', 350, 360, 0.9, '#c98d3e'],
    ['cat', 250, 516, 0.8, '#24183f'], ['moon', 500, 100, 0.8, '#ffe9b8'],
    ['starlamp', 110, 250, 0.85, '#ffcf5c'], ['moth', 330, 200, 0.85, '#f7d98a'],
    ['jar', 470, 350, 0.8, '#2e7d7b'], ['books', 230, 330, 0.8, '#b33a48'],
    ['crystal', 140, 520, 0.75, '#ff8f7a'], ['teapot', 390, 512, 0.75, '#d96f9e'],
  ],
  diffs: [
    [8, 'missing'], [2, 'recolored', '#7fd4d9'], [5, 'mirrored'], [12, 'extra'],
    [3, 'moved', [-38, -16]], [4, 'resized', 1.36], [0, 'recolored', '#ffd3e4'],
    [9, 'missing'], [10, 'moved', [34, 28]],
  ] },
{ name: 'The Underwater Post Office', back: 'deep', bg: 'assets/plate08-underwater-post-office-bg.jpg',
  sky: ['#0a2a4a', '#14507d', '#2e8e9e'], ground: '#0d3d52', ground2: '#082a3a', frame: '#aee9ec',
  props: [
    ['postbox', 150, 440, 1.1, '#b33a48'], ['octopus', 400, 440, 1.15, '#d96f9e'],
    ['envelope', 290, 220, 0.95, '#f3e2bb'], ['chest', 500, 500, 0.95, '#8a5a2b'],
    ['seaweed', 80, 470, 1.05, '#2c9d6e'], ['fish', 470, 180, 0.9, '#f5a83d'],
    ['shell', 260, 510, 0.9, '#ffd3e4'], ['key', 340, 330, 0.85, '#ffcf5c'],
    ['jellyfish', 120, 200, 0.9, '#aee9ec'], ['cat', 220, 516, 0.75, '#0d2a33'],
    ['starlamp', 520, 300, 0.85, '#ffcf5c'], ['moth', 380, 130, 0.8, '#f2c14e'],
    ['pearl', 450, 516, 0.8, '#fff3d6'], ['anchor', 320, 500, 0.85, '#8a97a8'],
  ],
  diffs: [
    [8, 'missing'], [0, 'recolored', '#2e7d7b'], [2, 'mirrored'], [12, 'extra'],
    [5, 'moved', [-42, 26]], [4, 'resized', 0.74], [1, 'recolored', '#8e6fd8'],
    [10, 'missing'], [11, 'moved', [38, 30]], [7, 'resized', 1.42],
  ] },
];

/* Plates 9-25: authored themes on a shared slot layout, so every plate keeps
   fourteen readable props and all six misprint types. */
const SLOT_LAYOUT = [
  [88, 118], [202, 92], [318, 126], [434, 94], [512, 156],
  [104, 258], [228, 232], [352, 262], [478, 246],
  [86, 402], [196, 442], [316, 408], [436, 448], [518, 392],
];
const PROP_COLOURS = ['#ffcf5c', '#d96f9e', '#2e7d7b', '#8e6fd8', '#e0a83c',
  '#7fd4d9', '#b33a48', '#3f7d4e', '#f3e2bb', '#5b3a8e'];
const SYMMETRIC = new Set(['moon', 'sun', 'gear', 'crystal', 'pearl', 'starlamp',
  'jar', 'pot', 'bucket', 'fountain', 'table', 'bookcase', 'house', 'tent',
  'oven', 'postbox', 'chest', 'beehive', 'lighthouse', 'waterfall', 'mushroom']);
const BIG_PROPS = new Set(['bookcase', 'train', 'tower', 'house', 'tent',
  'fountain', 'whale', 'lighthouse', 'waterfall', 'oven']);
function authoredPlate(name, bg, sky, ground, frame, kinds, diffCount, seed) {
  const props = kinds.map((kind, i) => {
    const slot = SLOT_LAYOUT[(i + seed) % SLOT_LAYOUT.length];
    const jitter = ((seed * 37 + i * 53) % 25) - 12;
    return [kind, slot[0] + jitter, slot[1] + ((seed * 17 + i * 29) % 21) - 10,
      BIG_PROPS.has(kind) ? 0.82 : 0.78 + ((i + seed) % 4) * 0.07,
      PROP_COLOURS[(i * 3 + seed) % PROP_COLOURS.length]];
  });
  const order = [0, 3, 5, 7, 9, 11, 13, 2, 10, 6];
  const types = ['missing', 'recolored', 'mirrored', 'extra', 'moved', 'resized'];
  const diffs = order.slice(0, diffCount).map((propIndex, i) => {
    let type = types[(i + seed) % types.length];
    const kind = kinds[propIndex];
    if (type === 'mirrored' && SYMMETRIC.has(kind)) type = 'resized';
    if (type === 'recolored')
      return [propIndex, type, PROP_COLOURS[(propIndex + seed + 4) % PROP_COLOURS.length]];
    if (type === 'moved') {
      const [x, y] = props[propIndex].slice(1, 3);
      return [propIndex, type, [x < 287 ? 36 : -36, y < 274 ? 26 : -26]];
    }
    if (type === 'resized') return [propIndex, type, i % 2 ? 1.34 : 0.74];
    return [propIndex, type];
  });
  if (!diffs.some((d) => d[1] === 'mirrored')) {
    const counts = {};
    for (const d of diffs) counts[d[1]] = (counts[d[1]] || 0) + 1;
    const fix = diffs.find((d) => counts[d[1]] > 1 && !SYMMETRIC.has(kinds[d[0]]));
    if (fix) { fix[1] = 'mirrored'; delete fix[2]; }
  }
  return { name, back: 'painted', bg, sky, ground, ground2: ground, frame, props, diffs };
}
PLATES.push(
  authoredPlate('The Mushroom Village', 'assets/plate09-mushroom-village-bg.jpg',
    ['#1c1638', '#3a2a63', '#7a4a7e'], '#24351f', '#cbbcf2',
    ['mushroom', 'house', 'flowers', 'plant', 'moth', 'butterfly', 'cat',
     'starlamp', 'bench', 'pot', 'jar', 'owl', 'crystal', 'key'], 10, 1),
  authoredPlate('The Skywhale Harbor', 'assets/plate10-skywhale-harbor-bg.jpg',
    ['#16224a', '#3a4a8e', '#c97a9e'], '#2b3a63', '#aee9ec',
    ['whale', 'kite', 'bird', 'anchor', 'chest', 'starlamp', 'moon', 'comet',
     'fish', 'bucket', 'sign', 'tower', 'cat', 'key'], 9, 2),
  authoredPlate('The Crystal Cave', 'assets/plate11-crystal-cave-bg.jpg',
    ['#120f2e', '#2e2358', '#5b3a8e'], '#1c1638', '#aee9ec',
    ['crystal', 'mushroom', 'pearl', 'key', 'chest', 'owl', 'starlamp',
     'plant', 'cat', 'jar', 'fountain', 'bench', 'moth', 'crystal'], 10, 3),
  authoredPlate('The Paper Crane Shrine', 'assets/plate12-paper-crane-shrine-bg.jpg',
    ['#2a1c44', '#6b3a6e', '#e8a0b8'], '#33241f', '#ffd9a0',
    ['crane', 'bird', 'kite', 'envelope', 'flowers', 'pine', 'starlamp',
     'bench', 'cat', 'jar', 'key', 'moth', 'butterfly', 'sign'], 10, 4),
  authoredPlate('The Aurora Lighthouse', 'assets/plate13-aurora-lighthouse-bg.jpg',
    ['#0d1b33', '#1f4a5e', '#3f9e8e'], '#16283d', '#aee9ec',
    ['lighthouse', 'moon', 'comet', 'starlamp', 'anchor', 'chest', 'fish',
     'bird', 'cat', 'bucket', 'sign', 'tower', 'crystal', 'key'], 9, 5),
  authoredPlate('The Clockwork Kitchen', 'assets/plate14-clockwork-kitchen-bg.jpg',
    ['#33200f', '#6b4226', '#c97a4a'], '#402a18', '#ffd9a0',
    ['gear', 'oven', 'teapot', 'cupcake', 'bread', 'table', 'chair', 'jar',
     'pot', 'cat', 'key', 'flowers', 'gear', 'moth'], 10, 6),
  authoredPlate('The Moonlit Vineyard', 'assets/plate15-moonlit-vineyard-bg.jpg',
    ['#1c1c3d', '#4a3a6e', '#8e6fa8'], '#26351f', '#cbbcf2',
    ['plant', 'flowers', 'jar', 'bench', 'cat', 'moth', 'butterfly',
     'starlamp', 'moon', 'pot', 'bucket', 'house', 'owl', 'key'], 9, 7),
  authoredPlate('The Floating Bookshop', 'assets/plate16-floating-bookshop-bg.jpg',
    ['#24183f', '#5b3a8e', '#d96f9e'], '#33245c', '#ffd9a0',
    ['books', 'bookcase', 'kite', 'bird', 'cat', 'chair', 'table', 'starlamp',
     'globe', 'chart', 'envelope', 'key', 'moth', 'teapot'], 10, 8),
  authoredPlate('The Sunken Greenhouse', 'assets/plate17-sunken-greenhouse-bg.jpg',
    ['#0d2a33', '#14505e', '#2e8e7b'], '#0f3329', '#aee9ec',
    ['plant', 'coral', 'fish', 'jellyfish', 'shell', 'pearl', 'flowers',
     'seaweed', 'turtle', 'cat', 'starlamp', 'jar', 'crystal', 'moth'], 10, 9),
  authoredPlate('The Midnight Carnival', 'assets/plate18-midnight-carnival-bg.jpg',
    ['#1c1038', '#4a2358', '#a63d6e'], '#2b1c44', '#ffcf5c',
    ['tent', 'kite', 'gift', 'starlamp', 'moon', 'cat', 'bench', 'sign',
     'cupcake', 'chair', 'table', 'moth', 'butterfly', 'key'], 9, 10),
  authoredPlate('The Dragonfly Marsh', 'assets/plate19-dragonfly-marsh-bg.jpg',
    ['#14261f', '#2c5a4a', '#7ab89e'], '#1c3329', '#d9f6c9',
    ['butterfly', 'plant', 'flowers', 'fish', 'cat', 'fountain', 'bench',
     'jar', 'moth', 'bird', 'starlamp', 'pot', 'crystal', 'key'], 10, 11),
  authoredPlate('The Starforge Workshop', 'assets/plate20-starforge-workshop-bg.jpg',
    ['#241418', '#5e2a1f', '#c96a3a'], '#33201a', '#ffcf5c',
    ['gear', 'crystal', 'table', 'key', 'chest', 'starlamp', 'oven', 'jar',
     'cat', 'chart', 'globe', 'moth', 'sign', 'bench'], 9, 12),
  authoredPlate('The Honeybee Apiary', 'assets/plate21-honeybee-apiary-bg.jpg',
    ['#2a2410', '#6e5a1f', '#e0b84a'], '#3d3319', '#ffe9b8',
    ['beehive', 'flowers', 'plant', 'butterfly', 'moth', 'jar', 'pot',
     'bench', 'cat', 'house', 'starlamp', 'bird', 'bucket', 'key'], 10, 13),
  authoredPlate('The Frozen Waterfall', 'assets/plate22-frozen-waterfall-bg.jpg',
    ['#16283d', '#3a5a8e', '#a8c9e8'], '#dfe9f5', '#aee9ec',
    ['waterfall', 'pine', 'snowman', 'crystal', 'owl', 'bench', 'starlamp',
     'cat', 'moon', 'comet', 'sign', 'jar', 'moth', 'key'], 10, 14),
  authoredPlate('The Sandcastle Kingdom', 'assets/plate23-sandcastle-kingdom-bg.jpg',
    ['#2a2a5e', '#8e5a7e', '#f2b880'], '#e8c98a', '#ffe9b8',
    ['tent', 'shell', 'bucket', 'anchor', 'fish', 'cat', 'starlamp', 'sign',
     'chest', 'pearl', 'kite', 'bird', 'moth', 'key'], 9, 15),
  authoredPlate('The Owl Parliament', 'assets/plate24-owl-parliament-bg.jpg',
    ['#1c1638', '#3d2a5e', '#7a5a8e'], '#2b2144', '#ffd9a0',
    ['owl', 'books', 'bookcase', 'chair', 'table', 'chart', 'globe',
     'starlamp', 'cat', 'key', 'envelope', 'moth', 'teapot', 'crystal'], 10, 16),
  authoredPlate('The Moonmoth Sanctuary', 'assets/plate25-moonmoth-sanctuary-bg.jpg',
    ['#120f33', '#3a2a7e', '#d96f9e'], '#24183f', '#ffcf5c',
    ['moth', 'moon', 'flowers', 'crystal', 'plant', 'butterfly', 'cat',
     'starlamp', 'fountain', 'bench', 'key', 'jar', 'owl', 'comet'], 10, 17),
);

function countMisprints() { return PLATES.reduce((n, p) => n + p.diffs.length, 0); }
