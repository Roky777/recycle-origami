import { paperCrafts } from './paper-folds.js';
import { litter } from './harbor-litter.js';
import { fairHunts, harborHunts } from './harbor-hunts.js';

export const areas = [
  { name: 'Community garden', art: 'harbor-garden.webp', bag: [85, 85], replaySpots: [
    [44, 63], [64, 86], [65, 56], [34, 87], [14, 82], [23, 60], [50, 91], [77, 75],
    [56, 73], [19, 89],
  ], bonus: [['flask', 57, 70], ['bucket', 21, 85]], pieces: [
    ['sheet', 27, 66], ['peel', 53, 79], ['pot', 67, 57], ['snip', 38, 87],
    ['carrot', 15, 84], ['envelope', 42, 61], ['pin', 64, 91], ['orange', 76, 73],
  ] },
  { name: 'Beach cove', art: 'harbor-shore.webp', bag: [86, 86], bonus: [['orange', 28, 76], ['pouch', 62, 69]], pieces: [
    ['core', 21, 75], ['snip', 46, 58], ['pot', 55, 83], ['sheet', 72, 68],
    ['melon', 15, 89], ['flask', 32, 87], ['corn', 36, 67], ['tube', 65, 91],
  ] },
  { name: 'Ferry quay', art: 'harbor-quay.webp', bag: [83, 88], bonus: [['envelope', 21, 91], ['carton', 54, 76]], pieces: [
    ['pot', 27, 81], ['peel', 48, 86], ['sheet', 66, 81],
    ['news', 18, 68], ['carton', 32, 62], ['pouch', 43, 69], ['bucket', 35, 91], ['melon', 59, 92],
  ] },
];

const originalCounts = [4, 4, 3];
const load = areas => areas.flatMap(area => area.pieces.map(([key]) => litter[key]));
const originalAreas = areas.map((area, i) => ({ ...area, pieces: area.pieces.slice(0, originalCounts[i]) }));
const originalLoad = load(originalAreas);
export const sortingLoad = load(areas);
export function missionArea(state, index = state.area) {
  if (state.litterVersion === 1) return { ...originalAreas[index], required: originalAreas[index].pieces.length };
  const area = areas[index];
  if (state.litterVersion === 4) {
    const { core, extra } = fairHunts[index];
    const hunt = harborHunts[index];
    return { ...area, route: hunt.route, required: core.length, pieces: [...core,...extra].map(i => hunt.pieces[i]) };
  }
  const hunt = state.litterVersion === 3 ? harborHunts[index] : area;
  const bonusCount = state.litterVersion === 3 ? state.loadout?.reuse ?? 0 : state.loadout?.reuse >= 3 ? 2 : state.loadout?.reuse >= 1 ? 1 : 0;
  return { ...area, route: hunt.route, required: hunt.pieces.length, pieces: [...hunt.pieces, ...hunt.bonus.slice(0, bonusCount)] };
}
export function missionLoad(state) {
  if (state.litterVersion === 1) return originalLoad;
  if (state.litterVersion >= 3) {
    const { required, pieces } = missionArea(state);
    // Keep core pieces in their usual order and only sort bonus pieces that made it into the bag.
    return pieces.filter((_, index) => index < required || state.picked.includes(index)).map(([key]) => litter[key]);
  }
  return state.loadout?.reuse ? load(areas.map((_, index) => missionArea(state, index))) : sortingLoad;
}
const apple = litter.core[0];
const leaves = 'factory-leaves.png';
const soil = 'ranger-compost-basket.webp';
const pot = litter.pot[0];
export const millSheet = 'harbor-wet-sheet.png';

export const litterPiece = key => litter[key];
export const cargoKeys = ['paper', 'food', 'reuse'];
// Start with paper on every fresh run, independent of the map's array order.
export const fairOrder = cargoKeys.map(kind => harborHunts.findIndex(area => area.route === kind));

// Every action has a visible material output or change before the next control lights up.
export const routes = {
  paper: {
    name: 'Paper mill', art: 'harbor-mill.webp', hue: '#51acc8',
    input: litter.sheet[0], product: millSheet, produced: 'Recycled paper sheet',
    steps: [
      { action: 'load', label: 'Put the old paper in the pulper', slot: 0, cue: 'paper', before: null, after: litter.sheet[0], source: litter.sheet[0] },
      { action: 'soak', label: 'Pour water over the scraps', slot: 0, cue: 'pour', before: litter.sheet[0], after: 'soaked-paper', source: 'ranger-copper-can.webp' },
      { action: 'crank', label: 'Stir the soaked paper into pulp', slot: 0, cue: 'machine-turn', before: 'soaked-paper', after: 'harbor-pulp.png' },
      { action: 'screen', label: 'Spread pulp across the mesh', slot: 1, cue: 'pour', before: 'harbor-pulp.png', after: millSheet },
      { action: 'drain-sheet', label: 'Lift the mesh to drain the sheet', slot: 1, cue: 'pour', before: millSheet, after: 'drained-sheet' },
      { action: 'press', label: 'Roll across the sheet to squeeze out water', slot: 1, cue: 'press', before: 'drained-sheet', after: 'pressed-sheet' },
      { action: 'dry', label: 'Turn on warm air to dry the sheet', slot: 1, cue: 'workshop-output', before: 'pressed-sheet', after: 'dry-sheet' },
      { action: 'craft', label: 'Fold the dry sheet into a craft', slot: 2, cue: 'paper', before: 'dry-sheet', after: millSheet },
    ],
    upgrades: [
      { name: 'Gold garden pinwheel', sprite: 'harbor-pinwheel.png', paint: '' },
      { name: 'Coral garden pinwheel', sprite: 'harbor-pinwheel.png', paint: 'coral' },
    ],
  },
  food: {
    name: 'Compost shed', art: 'harbor-compost.webp', hue: '#e3a556',
    input: litter.core[0], product: 'harbor-seed-tray.png', produced: 'Compost seed tray',
    steps: [
      { action: 'load', label: 'Drop the apple core into the drum', slot: 0, cue: 'tip', before: null, after: apple, source: apple },
      { action: 'choice', label: 'Add dry leaves to the apple core', slot: 0, cue: 'paper', before: apple, after: 'apple-and-leaves', options: [
        ['rock.png', 'Rock', false], [leaves, 'Dry leaves', true],
      ] },
      { action: 'water', label: 'Moisten the apple and leaves', slot: 0, cue: 'pour', before: 'apple-and-leaves', after: 'damp-scraps', source: 'ranger-copper-can.webp' },
      { action: 'crank', label: 'Turn the scraps to mix in air', slot: 1, cue: 'machine-turn', before: 'damp-scraps', after: 'mixed-scraps' },
      { action: 'time', label: 'Watch the scraps break down over months', slot: 1, cue: 'clock', before: 'mixed-scraps', after: 'coarse-compost' },
      { action: 'screen', label: 'Shake fine compost through the sieve', slot: 2, cue: 'workshop-output', before: 'coarse-compost', after: 'sifted-compost' },
      { action: 'clear-sieve', label: 'Pick out the twig caught in the sieve', slot: 2, cue: 'paper', before: 'sifted-compost', after: 'fine-compost' },
      { action: 'fill-tray', label: 'Add the fine compost to potting soil in the egg carton', slot: 2, cue: 'workshop-output',
        before: 'fine-compost', after: 'harbor-seed-tray.png', source: soil },
    ],
    upgrades: [
      { name: 'Sunflower bed', sprite: 'harbor-flower.png', paint: '' },
      { name: 'Golden pollinator flowers', sprite: 'harbor-flower.png', paint: 'cluster' },
    ],
  },
  reuse: {
    name: 'Repair and reuse workshop', art: 'harbor-reuse.webp', hue: '#b2ca7e',
    input: litter.pot[0], product: 'harbor-planter.png', produced: 'A replanted flowerpot',
    steps: [
      { action: 'load', label: 'Bring the old pot to the washbasin', slot: 0, cue: 'tip', before: null, after: pot, source: pot },
      { action: 'wash', label: 'Scrub the dirt off the pot', slot: 0, cue: 'pour', before: pot, after: 'soapy-pot' },
      { action: 'rinse', label: 'Turn the tap to rinse the pot', slot: 0, cue: 'pour', before: 'soapy-pot', after: pot },
      { action: 'choice', label: 'Pick the intact pot to reuse', slot: 1, cue: 'sort', before: null, after: pot, options: [
        [pot, 'Intact pot', true], ['harbor-broken-pot.png', 'Cracked pot', false],
      ] },
      { action: 'fill-pot', label: 'Scoop potting soil into the clean pot', slot: 2, cue: 'tip', before: pot, after: 'filled-pot', source: soil },
      { action: 'plant', label: 'Set the seedling into the soil', slot: 2, cue: 'connection', before: 'filled-pot', after: 'harbor-planter.png', source: 'ranger-seedling.webp' },
      { action: 'water-plant', label: 'Water the soil around the seedling', slot: 2, cue: 'pour', before: 'harbor-planter.png', after: 'harbor-planter.png', source: 'ranger-copper-can.webp' },
    ],
    upgrades: [
      { name: 'Coral garden bench', sprite: 'harbor-bench.png', paint: '' },
      { name: 'Turquoise birdbath', sprite: 'harbor-birdbath.png', paint: '' },
    ],
  },
};

const saveKey = 'earth-care-rangers:harbor-v1';
const scenes = ['case', 'clean', 'sort', 'dock', 'factory', 'market', 'build', 'festival', 'craftbook'];
const getLevels = levels => Object.fromEntries(cargoKeys.map(kind => [
  kind, Number.isInteger(levels?.[kind]) ? Math.max(0, Math.min(4, levels[kind])) : 0,
]));
export const newMission = (owned = {}, flags = false, progress = {}) => {
  const levels = getLevels(progress.levels);
  return { phase: 'case', area: fairOrder[0], picked: [], sorted: 0, route: null, step: 0, processVersion: 2,
    coins: progress.coins ?? 0, owned, built: {}, paid: [], fairProjects: [...(progress.fairProjects ?? progress.paid ?? [])], flags, litterVersion: 4, levels, loadout: { ...levels }, economyVersion: 3, clueUsed: false, crafts: progress.crafts ?? [], craftKind: null, craftStep: 0, craftLesson: null, paperPractice: false, records: progress.records ?? {} };
};

const validKits = kits => kits && Object.entries(kits).every(([key, option]) => routes[key]?.upgrades[option]);

export function readMission(storage) {
  try {
    const saved = JSON.parse(storage.getItem(saveKey));
    // In-progress saves use the original pickup and sort order until the next patrol.
    if (saved && saved.litterVersion == null) saved.litterVersion = saved.phase === 'case' ? 2 : 1;
    if (saved) {
      if (saved.processVersion !== 2 && saved.phase === 'factory' && routes[saved.route]) {
        const oldSteps = { paper:[0,1,2,3,5,6,7,8], food:[0,1,2,3,4,5,7,8], reuse:[0,1,3,5,7] }[saved.route];
        saved.step = oldSteps[saved.step] ?? saved.step;
      }
      saved.processVersion = 2;
      saved.fairProjects = cargoKeys.filter(kind => [saved.fairProjects, saved.paid].some(list => Array.isArray(list) && list.includes(kind)));
      saved.levels = getLevels(saved.levels ?? Object.fromEntries(Object.keys({ ...saved.owned, ...saved.built }).map(kind => [kind, 1])));
      saved.loadout = getLevels(saved.loadout);
      saved.economyVersion = 3;
      saved.records = Object.fromEntries(['boat','plane'].flatMap(kind => {
        const entry = saved.records?.[kind];
        return entry && Number.isFinite(entry.time) && entry.time > 0 && Number.isSafeInteger(entry.score) &&
          entry.score >= 0 && entry.score <= 8 ? [[kind, entry]] : [];
      }));
      saved.clueUsed = Boolean(saved.clueUsed);
      saved.paperPractice = saved.paperPractice === true && saved.phase === 'factory' && saved.route === 'paper';
      saved.crafts = Array.isArray(saved.crafts) ? [...new Set(saved.crafts.filter(key => Object.hasOwn(paperCrafts, key)))] : [];
      saved.craftKind = Object.hasOwn(paperCrafts, saved.craftKind) ? saved.craftKind : null;
      const foldCount = paperCrafts[saved.craftKind]?.folds.length ?? 0;
      saved.craftStep = Number.isInteger(saved.craftStep) ? Math.max(0, Math.min(foldCount, saved.craftStep)) : 0;

      if (!['table', 'screen'].includes(saved.craftLesson)) saved.craftLesson = saved.craftStep > 0 ? 'screen' : null;

      if (saved.phase === 'case') {
        saved.litterVersion = 4;
        saved.area = fairOrder[0];
      } else if (saved.phase === 'clean' && saved.litterVersion < 3) saved.litterVersion = 3;
    }
    if (saved && scenes.includes(saved.phase) && Number.isInteger(saved.area) && areas[saved.area]
        && [1, 2, 3, 4].includes(saved.litterVersion)
        && Array.isArray(saved.picked) && saved.picked.every(index => Number.isInteger(index) && missionArea(saved).pieces[index])
        && Number.isInteger(saved.sorted) && saved.sorted >= 0 && saved.sorted <= missionLoad(saved).length
        && Number.isSafeInteger(saved.coins) && saved.coins >= 0
        && Array.isArray(saved.paid) && saved.paid.every(key => cargoKeys.includes(key))
        && validKits(saved.built) && validKits(saved.owned)
        && (!['factory', 'market', 'build'].includes(saved.phase) || cargoKeys.includes(saved.route) && Number.isInteger(saved.step) && saved.step >= 0 && saved.step <= routes[saved.route].steps.length)) {
      return saved;
    }
  } catch {}
  return newMission();
}

export function saveMission(storage, state) {
  try { storage.setItem(saveKey, JSON.stringify(state)); } catch {}
}

export function nextFairOrder(state) {
  const order = state.litterVersion === 4 ? fairOrder : [0, 1, 2];
  const index = order.find(candidate => !state.paid.includes(harborHunts[candidate].route));
  return index === undefined ? null : { index, route: harborHunts[index].route, name: areas[index].name };
}

export function nextWorkshopStop(state) {
  if (state.phase !== 'build') return false;
  if (state.route && state.paid.includes(state.route)) state.built[state.route] ??= 0;
  const complete = cargoKeys.every(kind => state.paid.includes(kind));
  state.phase = complete ? 'festival' : state.litterVersion >= 3 ? 'clean' : 'dock';
  if (!complete && state.litterVersion >= 3) {
    state.area = nextFairOrder(state).index;
    state.picked = [];
    state.sorted = 0;
    state.step = 0;
    state.route = null;
    state.loadout = { ...state.levels };
    state.clueUsed = false;
  }
  return true;
}


export function recordCourse(state, kind, run) {
  const previous = state.records[kind];
  if (previous && (previous.score > run.score || previous.score === run.score && previous.time <= run.time)) return false;
  state.records[kind] = run;
  return true;
}
