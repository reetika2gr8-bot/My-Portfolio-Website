import { ANCHORS, OBJECTS } from './objects.js';

// A full 16:9 illustration, fitted to the same stage as the original layered room.
export const ROOM_ILLUSTRATION = Object.values(import.meta.glob(
  '../assets/character-rig/room-clean.webp', { eager: true, import: 'default', query: '?url' },
))[0];

export const ROOM_TURN_POSE = Object.values(import.meta.glob(
  '../assets/character-rig/head-neutral.webp', { eager: true, import: 'default', query: '?url' },
))[0];

const expressionFiles = import.meta.glob('../assets/character-rig/head-*.webp', {
  eager: true, import: 'default', query: '?url',
});
export const ROOM_EXPRESSIONS = Object.fromEntries(Object.entries(expressionFiles).map(
  ([path, url]) => [path.split('/').at(-1).replace('.webp', '').replace('head-', ''), url],
));

export const ROOM_DRAWER_ART = Object.values(import.meta.glob(
  '../assets/rainy-room-drawer.webp', { eager: true, import: 'default', query: '?url' },
))[0];

const catAssets = import.meta.glob('../assets/cat/*.webp', {
  eager: true, import: 'default', query: '?url',
});
export const PAINTED_CAT = Object.fromEntries(Object.entries(catAssets).map(
  ([path, url]) => [path.split('/').at(-1).replace('.webp', ''), url],
));

const bounds = {
  monitor: [463, 291, 238, 157],
  character: [673, 293, 230, 280],
  sketchbook: [911, 447, 198, 58],
  pinboard: [653, 186, 291, 104],
  books: [1011, 67, 256, 112],
  door: [1326, 32, 244, 496],
  window: [120, 30, 254, 365],
  radio: [172, 408, 141, 107],
  cat: [1355, 580, 152, 80],
  coffee: [1115, 422, 68, 70],
  clock: [450, 467, 75, 27],
  lamp: [1061, 267, 117, 94],
  poster: [679, 16, 262, 153],
  drawer: [1033, 535, 211, 89],
  plant: [247, 526, 173, 244],
};

export const ILLUSTRATED_OBJECTS = OBJECTS.flatMap((object) => {
  const box = bounds[object.id];
  if (!box) return [];
  const [x, y, w, h] = box;
  return [{ ...object, x, y, w, h }];
});

export const ILLUSTRATED_ANCHORS = {
  ...ANCHORS,
  character: { x: 824, y: 320 },
  cat: { x: 1428, y: 578 },
  coffee: { x: 1148, y: 427 },
  clock: { x: 487, y: 462 },
  plant: { x: 330, y: 534 },
  poster: { x: 879, y: 147 },
};

export const CHARACTER_RIG = Object.fromEntries(Object.entries(import.meta.glob('../assets/character-rig/*.webp', { eager: true, import: 'default', query: '?url' })).map(([path,url]) => [path.split('/').at(-1).replace('.webp',''),url]));
