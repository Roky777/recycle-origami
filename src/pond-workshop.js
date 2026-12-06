import { pondSound } from './pond-sound.js';
import { aimRig, approachRig, attachRig, binRig, playRig, scrapRig, sortingSpriteFiles } from './sorting-yard-rig.js';
import { animateCoast } from './sorting-coast.js';
import { practiceLitter } from './harbor-litter.js';

const bins = [
  { key: 'food', art: 'ranger-character-scraps.webp', icon: 'ranger-field-core.webp', sticker: 'Wet scraps', name: 'Compost', x: 20, y: 54, width: 28.5, voice: 'paper' },
  { key: 'paper', art: 'ranger-character-paper.webp', icon: 'ranger-field-paper.webp', sticker: 'Dry paper', name: 'Paper recycling', x: 50, y: 53, width: 29.5, voice: 'lift' },
  { key: 'reuse', art: 'ranger-character-reuse.webp', icon: 'ranger-field-pot.webp', sticker: 'Reuse', name: 'Keep for reuse', x: 80, y: 53.8, width: 30, voice: 'connection' },
];
const parkArt = 'ranger-picnic-bank.webp';
const yardArt = 'ranger-sorting-yard.webp';
const sortingStation = 'beach-cleanup-coast.png';
const sortingCloud = 'beach-coastal-cloud.png';
const sortingBag = 'beach-kraft-bag.png';
const sortingBagFront = 'beach-kraft-bag-lip.png';
const sortingBoats = ['beach-fishing-launch.png', 'beach-sailing-dinghy.png'];
const yardSpitAt = 850;
const yardRejectTime = 1340;
const sortingArc = [
  { x: 32, y: 57.4, width: 25.5, ground: 79.5 },
  { x: 55, y: 48, width: 24.1, ground: 69.1 },
  { x: 78.5, y: 57.7, width: 26.6, ground: 80.7 },
];
const exteriorArt = 'ranger-crane-door.webp';
const shopArt = 'ranger-workshop.webp';
const habitatArt = 'ranger-nesting-trail.webp';
const wateringCan = 'ranger-copper-can.webp';
const robin = 'ranger-wool-robin.webp';
const flyingRobin = 'ranger-robin-flight.webp';
const nest = 'ranger-twig-nest.webp';
const trailSign = 'ranger-trail-sign.webp';
const compostTray = 'ranger-compost-basket.webp';
const hopper = 'ranger-copper-hopper.webp';
const chamber = 'ranger-glass-mixer.webp';
const press = 'ranger-press-frame.webp';
const seedling = 'ranger-seedling.webp';
const bloom = 'ranger-bloom.webp';
const pinwheel = 'ranger-paper-pinwheel.webp';
const offcut = 'ranger-paper-offcut.webp';
const plate = 'ranger-picnic-plate.webp';
const tote = 'ranger-field-carrier.webp';
const guest = 'ranger-picnic-guest.webp';
const guestBite = 'ranger-picnic-bite.webp';
const gear = 'ranger-machine-gear.webp';
const wheel = 'ranger-machine-wheel.webp';
const pressLever = 'ranger-machine-lever.webp';
const pressButton = 'ranger-machine-stamp.webp';
const tumbler = 'ranger-compost-tumbler.webp';
const conveyor = 'ranger-machine-belt.webp';
const cleanedPaper = 'park-film-gold-paper.webp';
const rounds = [
  {
    load: 'paper', input: 'ranger-field-paper.webp', second: offcut, output: pinwheel,
    pieces: [
      ['ranger-field-paper.webp', 'Used paper', 'paper'],
      ['ranger-field-pot.webp', 'An intact flowerpot', 'reuse'],
      ['ranger-field-peel.webp', 'Banana peel', 'food'],
      [offcut, 'Scrap of paper', 'paper'],
    ],
  },
  {
    load: 'food', input: 'ranger-field-core.webp', second: 'ranger-field-peel.webp', output: compostTray,
    pieces: [['ranger-field-core.webp', 'Core from the picnic', 'food']],
  },
];
const art = [
  yardArt, exteriorArt, shopArt, parkArt, habitatArt,
  robin, flyingRobin, nest, trailSign,
  hopper, chamber, press, 'factory-leaves.png',
  'rock.png', tote, wateringCan,
  seedling, bloom, plate, offcut, guest, guestBite, 'ranger-field-pot.webp', 'ranger-field-paper.webp', 'ranger-field-peel.webp', 'ranger-field-core.webp',
  'ranger-field-apple.webp', ...bins.map(bin => bin.art), compostTray,
  'ranger-hook.png', pinwheel, gear, wheel, pressLever, pressButton, tumbler, conveyor, cleanedPaper, 'ranger-machine-drawer.webp',
];
const keys = {
  play: '<path d="M9 5.7v12.6a1 1 0 0 0 1.55.83l9.2-6.3a1 1 0 0 0 0-1.66l-9.2-6.3A1 1 0 0 0 9 5.7Z" fill="currentColor" stroke="none"/>',
  replay: '<path d="M4 10a8 8 0 1 1 .6 6M4 4v6h6"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9H4Zm13-1a5.7 5.7 0 0 1 0 8m2.6-10.4a9 9 0 0 1 0 12.8"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9H4Zm13 1 4 4m0-4-4 4"/>',
  menu: '<path d="M5 9 12 3l7 6v11H5zM10 20v-6h4v6"/>',
  fullscreen: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
  window: '<path d="M4 9h5V4m11 5h-5V4M9 20v-5H4m11 5v-5h5"/>',
};
const symbol = key => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9">${keys[key]}</svg>`;
const coordinates = (x, y, width) => `--x:${x}%;--y:${y}%;--w:${width}%`;
const focusable = '[data-act]:not([data-act="sound"]), [data-drop]';
const moveEase = 'cubic-bezier(.45,.08,.24,1)';
const contactEase = 'cubic-bezier(.25,.68,.35,1)';
const decoded = new Map();
let cleanup;

function preload(src) {
  if (decoded.has(src)) return decoded.get(src);
  const image = new Image();
  const ready = new Promise(resolve => {
    image.onload = async () => { await image.decode().catch(() => {}); resolve(true); };
    image.onerror = () => resolve(false);
    image.src = src;
  });
  decoded.set(src, ready);
  return ready;
}

export function run(mode = 'play', hosted = {}, campaign) {
  cleanup?.();
  const root = document.querySelector('#rangers');
  if (!root) return;
  const sortingOnly = root.hasAttribute('data-sorting-yard');
  const yardBins = sortingOnly ? bins.map((bin, index) => ({ ...bin, ...sortingArc[index] })) : bins;
  const startScene = sortingOnly ? 'sort' : 'title';
  let yardBackground = yardArt;
  root.innerHTML = `<div class="pw-loading${sortingOnly ? ' sort-sr-only' : ''}" role="status">${sortingOnly ? 'Getting the sorting yard ready…' : 'Getting the workshop ready…'}</div>`;
  const events = new AbortController();
  const { signal } = events;
  const icon = (file, css = '') => `<img class="${css}" alt="" src="${url(file)}" draggable="false">`;
  const url = file => hosted[file] ?? new URL(`../assets/${file}`, import.meta.url).href;
  const music = sortingOnly ? pondSound(campaign ? { ambient: false, recorded: true } :
    { music: url('harbor-simplicity.mp3'), recorded: true }) : pondSound({ music: url('cycle-music.mp3') });
  const foley = new Audio(url('ranger-woodwork.mp3'));
  foley.volume = .27;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const picture = (file, x, y, width, css = '') => `<div class="pw-prop ${css}" style="${coordinates(x, y, width)}">${icon(file)}</div>`;
  const backdrop = name => `<div class="pw-backdrop" aria-hidden="true">${icon(name)}${name === sortingStation ?
    `<canvas class="sort-sea"></canvas><div class="sort-fleet">${sortingBoats.map(file => `<div class="sort-boat"><i></i>${icon(file)}</div>`).join('')}</div>
      <div class="sort-sky">${icon(sortingCloud, 'sort-cloud sort-cloud-near')}${icon(sortingCloud, 'sort-cloud sort-cloud-far')}</div>` : ''}</div>${sortingOnly ? '' : `<div class="pw-light" aria-hidden="true">${name === shopArt ? '' : '<i></i><i></i><i></i>'}</div>`}`;
  const voice = () => `<button class="pw-sound pw-button" data-act="sound" aria-label="${music.muted ? 'Unmute' : 'Mute'}" aria-pressed="${music.muted}">${symbol(music.muted ? 'mute' : 'sound')}</button>`;
  const fullscreen = () => `<button class="pw-button pw-fullscreen" data-act="fullscreen" aria-label="${document.fullscreenElement ? 'Exit full screen' : 'Full screen'}">${symbol(document.fullscreenElement ? 'window' : 'fullscreen')}</button>`;
  const stage = () => root.querySelector('.pw-stage');
  const say = message => { root.querySelector('[role="status"]').textContent = message; };
  const call = (beat, ms = 0) => {
    const timer = setTimeout(() => { timers.delete(timer); if (!signal.aborted) beat(); }, reduce.matches && ms ? 12 : ms);
    timers.add(timer);
  };
  const timers = new Set();
  const state = { scene: startScene, round: 0, item: campaign?.item ?? 0, machine: 0, picnic: 0, crank: 0, selected: false, locked: false };
  const yardPieces = () => campaign?.pieces ?? (sortingOnly ? practiceLitter : rounds[state.round].pieces);
  let drag;
  let lastMove = -Infinity;
  let keyboard = false;

  function sounds(cue) {
    music.cue(cue);
    if (cue === 'machine-turn' && !music.muted) {
      foley.currentTime = 0;
      foley.play().catch(() => {});
    }
  }

  function updateToolbar() {
    const bar = root.querySelector('.pw-toolbar');
    if (!bar) return;
    const focused = bar.contains(document.activeElement) ? document.activeElement.dataset.act : null;
    bar.querySelector('.pw-sound').outerHTML = voice();
    const screen = bar.querySelector('.pw-fullscreen');
    if (screen) screen.outerHTML = fullscreen();
    if (focused) bar.querySelector(`[data-act="${focused}"]`)?.focus({ preventScroll: true });
  }

  function frame(css, html, accessibleText) {
    const previousCamera = root.querySelector('.mf-camera');
    const cameraPose = previousCamera && getComputedStyle(previousCamera).transform;
    const previous = stage();
    const board = document.createElement('section');
    board.className = `pw-stage ${css}`;
    board.dataset.scene = state.scene;
    board.dataset.round = state.round;
    board.innerHTML = html;
    const action = board.querySelector('[data-act]:not([data-act="play"]):not([data-act="replay"])');
    if (action) action.classList.add('pw-ready');
    if (previous) {
      if (previous.dataset.scene === state.scene || (previous.dataset.scene === 'title' && state.scene === 'sort')) preserveMotion(previous, board);
      previous.replaceWith(board);
    } else {
      root.innerHTML = `<div class="pw-toolbar">${sortingOnly ? '' : `<button class="pw-button pw-menu" data-act="menu" aria-label="Main menu">${symbol('menu')}</button>`}${document.fullscreenEnabled ? fullscreen() : ''}${voice()}</div><p class="${sortingOnly ? 'sort-sr-only' : 'pw-hint'}" role="status" aria-live="polite"></p>`;
      root.prepend(board);
    }
    if (sortingOnly) board.querySelectorAll('[data-drop]').forEach(attachRig);
    root.classList.toggle('pw-show-hint', !sortingOnly && state.scene !== 'title');
    say(accessibleText);
    const camera = root.querySelector('.mf-camera');
    if (camera && cameraPose && !reduce.matches) {
      const pose = getComputedStyle(camera).transform;
      if (cameraPose !== pose) camera.animate([{ transform: cameraPose }, { transform: pose }], { duration: 620, easing: moveEase });
    }
  }

  function preserveMotion(previous, board) {
    const persistent = '.pw-backdrop, .pw-light, .pw-pond-ripples, .pw-guest, .pw-party-wheel, .mf-motor';
    for (const replacement of board.querySelectorAll(persistent)) {
      const key = replacement.classList.contains('pw-backdrop') ? 'pw-backdrop' :
        [...replacement.classList].find(name => name !== 'pw-prop');
      const existing = previous.querySelector(`.${key}`);
      const sameCoast = sortingOnly && key === 'pw-backdrop' && existing?.firstElementChild.src === replacement.firstElementChild.src;
      if (sameCoast || existing?.isEqualNode(replacement)) replacement.replaceWith(existing);
    }
    if (state.scene === 'sort') {
      for (const replacement of board.querySelectorAll('.pw-bin')) {
        const previousBin = previous.querySelector(`[data-drop="${replacement.dataset.drop}"]`);
        previousBin.classList.remove('happy', 'reject', 'watch', 'over');
        previousBin.style.removeProperty('--gaze');
        previousBin.style.removeProperty('--gaze-y');
        previousBin.querySelector('.pw-chew-crumbs')?.remove();
        previousBin.removeAttribute('tabindex');
        replacement.replaceWith(previousBin);
      }
    }
  }

  function focusAction() {
    if (!keyboard) return;
    const board = stage();
    (board.querySelector('[data-act]') ?? board.querySelector(focusable))?.focus({ preventScroll: true });
  }

  function binParts(bin) {
    if (sortingOnly) return binRig(bin.key, url);
    return `<span class="pw-bin-rig" aria-hidden="true"><span class="pw-hinge-cavity"></span>
      <span class="pw-bin-trunk">${icon(bin.art, 'pw-rig-shell')}
        <span class="pw-bin-face">
          <span class="pw-bin-brows"><i></i><i></i></span>
          <span class="pw-eyes"><i><em class="pw-eyelid"></em></i><i><em class="pw-eyelid"></em></i></span>
          <span class="pw-mouth"><i></i></span>
          <span class="pw-cheeks"></span>
        </span>
        <span class="pw-bin-badge">${icon(bin.icon)}<b>${bin.sticker}</b></span>
      </span>
      <span class="pw-rig-hinge">${icon(bin.art, 'pw-rig-loop')}</span>
      <span class="pw-ring-anchor"></span>
      <span class="pw-bin-inlet"></span>
    </span>`;
  }

  function itemButton(file, label, x, y, width) {
    return `<button class="pw-item" aria-pressed="${state.selected}" aria-label="${label}" data-act="item" style="${coordinates(x, y, width)}">${sortingOnly ? scrapRig(file, url) : icon(file)}</button>`;
  }

  function dropButton(key, label, x, y, width, css = '') {
    return `<button class="pw-drop ${css}" data-drop="${key}" aria-label="${label}" style="${coordinates(x, y, width)}"></button>`;
  }

  function control(key, label, x, y, width, css, file) {
    return `<button class="pw-control ${css}" data-act="${key}" aria-label="${label}" style="${coordinates(x, y, width)}"><span>${file ? icon(file) : ''}</span></button>`;
  }

  function yard() {
    const title = state.scene === 'title';
    const current = yardPieces()[state.item];
    const finished = sortingOnly && !current;
    const trayWidth = sortingOnly ? 17.7 : 11;
    const trayY = sortingOnly ? 86.6 : 88.4;
    const trayX = sortingOnly ? 55 : 50;
    const bag = sortingOnly ? sortingBag : tote;
    const stock = sortingOnly && current ? yardPieces().slice(state.item + 1, state.item + 3) : [];
    const bagStock = stock.length ? `<div class="sort-bag-stock" style="${coordinates(trayX, trayY - 6.1, trayWidth * .58)}" aria-hidden="true">${stock.map(([file]) => scrapRig(file, url)).join('')}</div>` : '';
    frame(`pw-yard pw-diorama ${title ? 'pw-yard-title' : ''}`, `<div class="pw-yard-camera">${backdrop(yardBackground)}
      ${yardBins.map((bin, index) => `<div class="pw-cast-shadow pw-shadow-${bin.key}" style="${coordinates(bin.x, bin.ground ?? 76.5 + index * .45, bin.width - 5)}" aria-hidden="true"></div>
        <button class="pw-bin pw-${bin.key}" aria-label="${bin.name}" data-drop="${bin.key}" ${state.scene === 'sort' ? '' : 'tabindex="-1"'} style="${coordinates(bin.x, bin.y, bin.width)};--n:${index}">${binParts(bin)}</button>`).join('')}
      ${title ? `<div class="pw-title"><span>Earth Care</span><strong>Rangers</strong></div>
        <button class="pw-play pw-button" data-act="play" aria-label="Play Earth Care Rangers">${symbol('play')}<span>Play</span></button>` :
        `${picture(bag, trayX, trayY, trayWidth, 'pw-tray')}${bagStock}${current ? itemButton(current[0], current[1], trayX, sortingOnly ? 82.7 : 85.5, sortingOnly ? 9.3 : 7.6) : ''}
          ${current || sortingOnly ? picture(sortingOnly ? sortingBagFront : bag, trayX, trayY, trayWidth, 'pw-tray-front') : ''}
          ${finished ? `<button class="pw-button pw-sort-again" data-act="${campaign ? 'continue-harbor' : 'play'}" aria-label="${campaign ? 'Go to the ferry' : 'Sort again'}">${symbol(campaign ? 'play' : 'replay')}</button>` : ''}
          ${state.scene === 'lift' ? `<div class="pw-crane" aria-hidden="true"><i class="pw-trolley"></i><div class="pw-line">${icon('ranger-hook.png')}</div></div>` : ''}`}</div>`,
      finished ? 'Thanks for keeping the beach clean!' : sortingOnly ? (state.item ? 'Where does this go?' : 'Sort the beach litter. Drag or tap the paper.') :
      title ? 'Earth Care Rangers' : state.scene === 'lift' ? 'Next stop: the workshop!' :
        state.round === 0 && state.item === 0 ? 'Drag the paper to a bin, or tap the paper and then a bin.' : `Which bin takes ${current[1].toLowerCase()}?`);
  }

  const recipes = [
    [
      { action: 'tip', label: 'Tap the bin to tip in the paper' },
      { key: 'mix-input', file: wateringCan, label: 'Move the watering can to the tank' },
      { action: 'turn', label: 'Tap or turn the wheel to make pulp' },
      { key: 'press-bed', kind: 'mesh', label: 'Move the tray of pulp under the press' },
      { action: 'lever', label: 'Tap or pull the lever to squeeze out water' },
      { action: 'stamp', label: 'Tap the button to fold a pinwheel' },
    ],
    [
      { action: 'tip', label: 'Tap the bin to tip in the scraps' },
      { key: 'mix-input', file: 'factory-leaves.png', label: 'Add dry leaves to the food scraps' },
      { key: 'mix-input', file: wateringCan, label: 'Add a little water to the compost mix' },
      { action: 'turn', label: 'Tap or turn the wheel to mix the compost' },
      { action: 'time', label: 'Tap the clock to let the compost break down' },
      { action: 'stamp', kind: 'drawer', label: 'Tap the drawer to collect the compost' },
    ],
  ];

  function machineTool(task) {
    const compost = state.round === 1;
    if (task.kind === 'drawer') return control('stamp', task.label, 51.5, 63, 14, 'mf-drawer-pull', 'ranger-machine-drawer.webp');
    if (task.key === 'press-bed') {
      return `<button type="button" class="pw-item mf-mesh" data-act="item" aria-pressed="${state.selected}" aria-label="${task.label}" style="${coordinates(49, 71, 13)}"><span><i></i></span></button>` +
        dropButton(task.key, 'Bed under the paper press', 74, 58, 15, 'mf-destination');
    }
    if (task.key) {
      return itemButton(task.file, task.label, 28, 84, 12) +
        dropButton(task.key, task.label, compost ? 36.5 : 48, compost ? 33 : 37, 16, 'mf-destination');
    }
    const handles = {
      turn: compost ? [73, 43.8, 12, 'pw-wheel mf-wheel', wheel] : [50.6, 75, 9.4, 'pw-wheel mf-wheel', wheel],
      lever: [82.4, 47, 13, 'pw-lever mf-lever', pressLever],
      time: [39.2, 44.7, 10, 'pw-wheel mf-dial'],
      stamp: [76, 76, 9.4, 'pw-stamp mf-stamp', pressButton],
    };
    return task.action === 'tip' ? '' : control(task.action, task.label, ...handles[task.action]);
  }

  function compostMachine(step) {
    return `<div class="mf-tumbler" aria-hidden="true">
      ${icon(tumbler)}
      <div class="mf-compost-hatch"></div>
      <div class="mf-compost-window">
        ${step > 0 && step < 5 ? icon('ranger-field-core.webp', 'mf-fragment mf-fragment-core') : ''}
        ${step > 1 && step < 5 ? icon('factory-leaves.png', 'mf-fragment mf-fragment-leaf') : ''}
        ${step >= 4 ? '<div class="mf-crumbled"></div>' : ''}
      </div>
      <div class="mf-compost-dial"><i></i></div>
      ${step === 4 ? '<div class="mf-compost-days" aria-hidden="true"><span>Day 1</span><span>Weeks later</span></div>' : ''}
    </div>`;
  }

  function shop() {
    const round = rounds[state.round];
    const compost = state.round === 1;
    const step = state.machine;
    const task = recipes[state.round][step];
    const outputX = compost ? 60 : 81;
    const outputY = compost ? 69 : 70;
    frame(`pw-shop mf-room pw-machine-${step} ${compost ? 'mf-compost' : 'mf-paper'}`, `<div class="mf-camera" data-station="${step < (compost ? 4 : 3) ? 'mix' : 'press'}">${backdrop(shopArt)}
      ${compost ? compostMachine(step) : `
      <div class="mf-pipe" aria-hidden="true"></div>
      <div class="mf-base" aria-hidden="true"><i></i><i></i><i></i></div>
      ${picture(hopper, 22, 44, 20, 'mf-hopper')}
      <div class="mf-neck" aria-hidden="true"></div>
      <div class="mf-mixer" aria-hidden="true">
        <div class="mf-tank">
          ${step > 0 ? '<i class="mf-fill"></i><span class="mf-mix-material"></span><span class="mf-pulp-fibres"><i></i><i></i><i></i><i></i></span>' : ''}
          ${step < 3 ? icon(round.input, 'mf-raw') : ''}
        </div>
        ${icon(chamber,'mf-glass')}
      </div>
      ${picture(gear, 37, 68, 7, 'pw-cog cog-a')}
      ${picture(gear, 42, 76, 5, 'pw-cog cog-b')}
      <div class="mf-conveyor" aria-hidden="true">${icon(conveyor)}<i></i></div>
      <div class="mf-output" aria-hidden="true">
        ${icon(press,'mf-frame')}
        <div class="mf-ram"><i></i></div><div class="mf-screen"></div><div class="mf-drips"><i></i><i></i></div>
        ${step >= 4 && step < 6 ? `<div class="mf-sheet">${icon(cleanedPaper)}<i></i><i></i></div>` : ''}
      </div>
      `}
      <div class="mf-motor" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="mf-flow-lights" aria-hidden="true">${recipes[state.round].map((_, index) => `<i class="${index < step ? 'done' : index === step ? 'active' : ''}"></i>`).join('')}</div>
      ${step === recipes[state.round].length - 1 ? picture(round.output, outputX, outputY, 15, 'mf-reveal') : ''}
      ${task ? machineTool(task) : itemButton(round.output, compost ? 'Carry the compost outside' : 'Carry the pinwheel to the picnic', outputX, outputY, 15) +
        dropButton('exit','Carry the finished material through the door',92,52,13,'pw-door-target')}</div>`,
      task?.label ?? (compost ? 'Move the compost to the door. The garden needs it!' : 'Move the pinwheel to the door. Let’s try it outside!'));
  }

  function picnic() {
    const step = state.picnic;
    const garden = state.round === 1;
    const prompts = garden
      ? ['Reuse the pot you saved.', 'Fill the pot with fresh compost.', 'Plant the seedling.', 'Fill the can with rainwater.', 'Turn off the tap to save water.', 'Which needs water, the seedling or the rock?', 'The seedling has water to grow.']
      : ['Place your pinwheel on the table.', 'Tap the pinwheel to spin it.', 'Serve the apple to the picnic guest.', 'Put the leftover core in the basket.'];
    frame(`pw-picnic pw-outdoors ${garden ? 'pw-garden' : ''}`, `${backdrop(parkArt)}${pondRipples()}
      <div class="pw-prop pw-guest pw-picnic-ranger" style="${coordinates(40, 36.5, 17)}" aria-hidden="true">
        ${icon(guest, 'pw-ranger-rest')}${!garden && step === 2 ? icon(guestBite, 'pw-ranger-bite') : ''}
      </div>
      ${!garden && step > 0 ? picture(plate, 51.5, 53.8, 10, 'pw-serving-dish') : ''}
      ${garden || step >= 1 ? picture(pinwheel, 63, 43, 10, `pw-party-wheel ${garden || step >= 2 ? 'spinning' : ''}`) : ''}
      ${garden && step === 0 ? picture(compostTray, 75, 74, 15, 'pw-compost-ready') : ''}
      ${garden && step >= 1 ? picture('ranger-field-pot.webp', 51, 49, 11, 'pw-garden-pot') : ''}
      ${garden && step >= 2 ? '<i class="pw-filled-pot" aria-hidden="true"></i>' : ''}
      ${garden && step >= 3 ? picture(step >= 6 ? bloom : seedling, 51, step >= 6 ? 37.8 : 40, step >= 6 ? 10 : 7.6, step >= 6 ? 'pw-bloom' : 'pw-seedling') +
        picture('ranger-field-pot.webp', 51, 49, 11, 'pw-pot-front') : ''}
      ${garden && step === 6 ? '<button class="pw-next pw-button" data-act="habitat">Nesting tree →</button>' : picnicActions(garden,step)}`,
      prompts[step]);
  }

  function pondRipples() {
    return '<div class="pw-pond-ripples" aria-hidden="true"><i></i><i></i><i></i></div>';
  }

  function dock() {
    const round = rounds[state.round];
    const bin = bins.find(entry => entry.key === round.load);
    frame('pw-dock', `${backdrop(exteriorArt)}
      <div class="pw-dock-line">${icon('ranger-hook.png')}</div>
      <div class="pw-feed-tray" aria-hidden="true">${icon(hopper)}</div>
      <button class="pw-bin pw-dock-load pw-${bin.key}" data-act="tip" aria-label="${recipes[state.round][0].label}" style="${coordinates(79, 37, 19)};--n:0">${binParts(bin)}</button>
      <div class="pw-dock-scraps" aria-hidden="true">${icon(round.input)}${icon(round.second)}</div>`,
      recipes[state.round][0].label);
  }

  function habitat() {
    const end = state.scene === 'end';
    frame(`pw-habitat ${end ? 'pw-finale' : ''}`, `${backdrop(habitatArt)}${pondRipples()}
      ${picture(nest, 16, 26.5, 8, 'pw-nest')}
      ${picture(robin, end ? 16 : 31, end ? 20.8 : 60, 8.5, end ? 'pw-nesting-bird' : 'pw-guest')}
      ${end ? picture(flyingRobin, 31, 60, 9.5, 'pw-fly') + picture(trailSign, 66.5, 69, 9, 'pw-path-marker') +
        `<div class="pw-results" aria-label="What you saved"><div>${icon('ranger-field-paper.webp')}<span>→</span>${icon(pinwheel)}<b>Paper recycled</b></div><div>${icon('ranger-field-core.webp')}<span>→</span>${icon(compostTray)}<b>Scraps composted</b></div><div>${icon('ranger-field-pot.webp')}<span>→</span>${icon(bloom)}<b>Pot reused</b></div></div>` +
        `<button class="pw-return-button" data-act="replay" aria-label="Take the basket back to sorting">${icon(tote)}${icon('ranger-field-paper.webp', 'pw-carry-scrap')}<b>Back to sorting</b></button>` :
        itemButton(trailSign, 'Give birds space marker', 32, 84, 10) +
        dropButton('path', 'Trail marker spot away from the nest', 66.5, 75, 18, 'pw-table-spot') +
        dropButton('nest', 'Bird nest in the tree', 16, 27, 14)}`,
      end ? 'The bird has a quiet place to nest.' : 'Mark the path to give the nesting bird space.');
  }

  function picnicActions(garden, step) {
    if (!garden) {
      if (step === 0) return itemButton(pinwheel, 'Place the finished pinwheel', 22, 76, 13) + dropButton('table','Pinwheel stand on the table',63,51,17,'pw-table-spot');
      if (step === 1) return control('wind','Spin the pinwheel',63,43,15,'pw-invisible');
      if (step === 2) return itemButton('ranger-field-apple.webp','Serve the picnic apple',29,83,11) + dropButton('guest','Serve the apple on the plate',51.5,53.3,16,'pw-plate');
      return itemButton('ranger-field-core.webp','Bring the leftover core back for compost',51.5,51,8) + dropButton('basket','Collection basket',78,78,18,'pw-basket') + picture(tote,78,78,17,'pw-return-box');
    }
    if (step === 4) {
      return picture(wateringCan, 89, 65, 13, 'pw-full-can') +
        '<div class="pw-running-tap" aria-hidden="true"><i></i><i></i><i></i></div>' +
        control('close-tap', 'Turn off the rain barrel tap', 88.6, 46.4, 9, 'pw-tap-control');
    }
    const moves = [
      ['ranger-field-pot.webp','Reuse the pot','bench','Place the pot on the table',51,52],
      [compostTray,'Put compost in the pot','pot','Fill the reused pot',51,47],
      [seedling,'Plant the seedling','soil','Plant the seedling in the compost',51,46],
      [wateringCan,'Collect rainwater','rain','Fill the watering can from the rain barrel',88,56],
      null,
      [wateringCan,'Water the living plant','plant','Give the seedling a drink',51,44],
    ];
    const [file,label,key,target,x,y] = moves[step];
    const [itemX, itemY] = step === 1 ? [75, 74] : step === 5 ? [89, 65] : [20, 83];
    return picture('rock.png',37,73,10) +
      itemButton(file,label,itemX,itemY,step === 1 ? 15 : 13) + dropButton(key,target,x,y,key === 'rain' ? 14 : 19,'pw-table-spot') +
      (step === 5 ? dropButton('rock','Nonliving rock',37,73,14) : '');
  }

  function render() {
    if (state.scene === 'shop') shop();
    else if (state.scene === 'dock') dock();
    else if (state.scene === 'picnic') picnic();
    else if (state.scene === 'habitat' || state.scene === 'end') habitat();
    else yard();
  }

  function react(group, name, time = 500) {
    group?.classList.remove('happy', 'reject', 'talk', 'watch', 'curious', 'startled');
    if (group) void group.offsetWidth;
    group?.classList.add(name);
    if (sortingOnly && group) playRig(group, name, time, reduce.matches);
    call(() => group?.classList.remove(name), time);
  }

  function sortingBurst(bin, variant) {
    if (reduce.matches || !bin.isConnected) return;
    const board = stage();
    const area = board.getBoundingClientRect();
    const mouth = center(bin.querySelector('[data-drop-anchor]'));
    const celebration = variant === 'celebrate';
    const reject = variant === 'reject';
    const fx = document.createElement('div');
    fx.className = `sort-fx sort-fx-${variant}`;
    fx.setAttribute('aria-hidden', 'true');
    fx.style.left = `${mouth.x - area.left}px`;
    fx.style.top = `${mouth.y - area.top - (celebration ? area.height * .13 : 0)}px`;
    const count = celebration ? 28 : reject ? 17 : 10;
    const spitDirection = Math.sign(area.left + area.width * .55 - mouth.x) || 1;
    for (let i = 0; i < count; i++) {
      const particle = document.createElement('img');
      particle.alt = '';
      particle.src = url(`beach-fx-${celebration ? (i % 3 ? 'star' : 'glint') : reject ? (i % 4 ? 'puff' : 'crumb') : (i % 3 ? 'crumb' : 'glint')}.png`);
      const angle = i * 2.39996;
      const distance = (celebration ? 12 : reject ? 10 : 4.7) * (.56 + (i % 6) / 10);
      particle.style.setProperty('--fx-x', `${(Math.cos(angle) * (reject ? .42 : 1) + (reject ? spitDirection * .68 : 0)) * distance}cqh`);
      particle.style.setProperty('--fx-y', `${(Math.sin(angle) * .7 - .28) * distance}cqh`);
      particle.style.setProperty('--fx-size', `${(celebration ? 2.1 : 1.6) + (i % 5) * .32}cqh`);
      particle.style.setProperty('--fx-delay', `${i % 6 * 19}ms`);
      particle.style.setProperty('--fx-roll', `${(i % 7 - 3) * 33}deg`);
      fx.append(particle);
    }
    board.append(fx);
    call(() => fx.remove(), 740);
  }

  function animateToken(token, target, accepted, origin, style) {
    if (reduce.matches || !token || !target) return;
    const raw = token.getBoundingClientRect();
    const goal = center(target.querySelector(sortingOnly ? '[data-drop-anchor]' : '.pw-bin-inlet') ?? target);
    const zoom = token.closest('.mf-camera')?.getBoundingClientRect().width / (token.closest('.mf-camera')?.offsetWidth || 1) || 1;
    const dx = (goal.x - raw.left - raw.width / 2) / zoom;
    const dy = (goal.y - raw.top - raw.height / 2) / zoom;
    const tx = origin ? (origin.x - (raw.left + raw.width / 2)) / zoom : 0;
    const ty = origin ? (origin.y - (raw.top + raw.height / 2)) / zoom : 0;
    token.classList.remove('held');
    const eating = target.matches('.pw-yard .pw-bin');
    if (sortingOnly && eating) {
      const motion = [
        { transform: `translate(${tx}px,${ty}px)`, opacity: 1, easing: contactEase },
        { transform: `translate(${dx}px,${dy - raw.height * .1}px) rotate(-8deg) scale(.68)`, opacity: 1, offset: accepted ? .70 : .18 },
        { transform: `translate(${dx}px,${dy}px) scale(.10)`, opacity: 0, offset: accepted ? 1 : .26 },
      ];
      if (!accepted) {
        const direction = Math.sign(-dx) || 1;
        motion.push(
          { transform: `translate(${dx}px,${dy}px) scale(.32)`, opacity: 0, offset: .62 },
          { transform: `translate(${dx}px,${dy}px) scale(.38)`, opacity: 1, offset: .65, easing: contactEase },
          { transform: `translate(${dx * .63 + direction * raw.width * .25}px,${dy - raw.height * .83}px) rotate(${direction * 69}deg) scale(.92)`, opacity: 1, offset: .77, easing: 'ease-in' },
          { transform: `translate(${direction * raw.width * .13}px,${raw.height * .05}px) rotate(${direction * 185}deg) scale(1.04,.84)`, opacity: 1, offset: .93, easing: 'ease-out' },
          { transform: 'none', opacity: 1 },
        );
      }
      token.animate(motion, { duration: accepted ? 342 : yardRejectTime, fill: accepted ? 'forwards' : 'none' });
      if (!accepted) call(() => {
        if (!token.isConnected || !state.locked || !target.isConnected) return;
        const mouth = center(target.querySelector('[data-drop-anchor]'));
        sortingBurst(target, 'reject');
        for (const neighbor of root.querySelectorAll('.pw-yard .pw-bin:not(.reject)')) {
          aimRig(neighbor, Math.sign(mouth.x - center(neighbor).x), -.44);
          react(neighbor, 'startled', 475);
          call(() => aimRig(neighbor), 475);
        }
      }, yardSpitAt);
      return;
    }
    if (eating) {
      token.animate([
        { transform: `translate(${tx}px,${ty}px)`, opacity: 1 },
        { transform: `translate(${dx}px,${dy - raw.width * .07}px) scale(.69)`, opacity: 1, offset: accepted ? .22 : .24 },
        { transform: `translate(${dx}px,${dy}px) scale(${accepted ? '.08' : '.46'})`, opacity: 0, offset: accepted ? .34 : .42 },
        { transform: accepted ? `translate(${dx}px,${dy}px) scale(.05)` : `translate(${dx + raw.width * .14}px,${dy - raw.width * .32}px) rotate(12deg) scale(.64)`, opacity: accepted ? 0 : 1, offset: accepted ? .76 : .75, easing: contactEase },
        { transform: accepted ? `translate(${dx}px,${dy}px) scale(.05)` : 'none', opacity: accepted ? 0 : 1 },
      ], { duration: accepted ? 1520 : 1230, easing: 'linear', fill: 'forwards' });
      return;
    }
    if (accepted && style) {
      const pour = style === 'pour';
      const lift = pour ? raw.width * .33 / zoom : 0;
      const moveX = dx - (pour ? raw.width * .31 / zoom : 0);
      const turn = pour ? 27 : 0;
      token.animate([
        { transform: `translate(${tx}px,${ty}px)` },
        { transform: `translate(${moveX}px,${dy - lift - raw.height * .07}px) rotate(${turn}deg)`, offset: .38 },
        { transform: `translate(${moveX}px,${dy - lift}px) rotate(${turn}deg)`, offset: .65 },
        { transform: `translate(${moveX}px,${dy - lift}px) rotate(${turn}deg) scale(${style === 'stow' ? .72 : 1})`, opacity: style === 'stow' ? .78 : 1 },
      ], { duration: pour ? 850 : 450, easing: contactEase, fill: 'forwards' });
      return;
    }
    token.animate([
      { transform: `translate(${tx}px,${ty}px) scale(1)`, opacity: 1 },
      { transform: `translate(${dx}px,${dy}px) scale(.6)`, opacity: 1, offset: .64 },
      { transform: accepted ? `translate(${dx}px,${dy}px) scale(.16)` : 'none', opacity: accepted ? 0 : 1 },
    ], { duration: accepted ? 430 : 620, easing: 'ease-in-out', fill: 'forwards' });
  }

  function to(next, { source, destination = '.pw-item', file, content } = {}) {
    const outgoing = stage();
    const from = source?.getBoundingClientRect();
    const previousHint = root.querySelector('.pw-hint').textContent;
    state.scene = next;
    sounds('connection');
    render();
    const arrive = () => {
      state.locked = false;
      focusAction();
    };
    if (reduce.matches) {
      arrive();
      return;
    }
    state.locked = true;
    const nextHint = root.querySelector('.pw-hint').textContent;
    say(previousHint);
    const incoming = stage();
    const arrival = incoming.querySelector(destination);
    const carriedContents = content ? incoming.querySelectorAll('.pw-tray-front, .pw-item') : [];
    const to = arrival?.getBoundingClientRect();
    outgoing.classList.add('pw-departing');
    outgoing.inert = true;
    incoming.inert = true;
    root.append(outgoing);
    const vertical = next === 'shop' || next === 'sort';
    const direction = next === 'shop' ? 1 : -1;
    const offset = vertical ? `0,${100 * direction}%` : '100%,0';
    const retreat = vertical ? `0,${-100 * direction}%` : '-100%,0';
    const duration = next === 'shop' ? 900 : 760;
    const timing = { duration, easing: moveEase, fill: 'both' };
    incoming.animate([{ transform: `translate(${offset})` }, { transform: 'none' }], timing);
    outgoing.animate([{ transform: 'none' }, { transform: `translate(${retreat})` }], timing);
    const edge = document.createElement('div');
    edge.className = `pw-shot-edge ${vertical ? 'pw-shot-edge-vertical' : ''}`;
    edge.setAttribute('aria-hidden', 'true');
    root.append(edge);
    const fromEdge = vertical ? `translateY(${direction > 0 ? 100 : 0}cqh)` : 'translateX(100cqw)';
    const toEdge = vertical ? `translateY(${direction > 0 ? 0 : 100}cqh)` : 'translateX(0)';
    edge.animate([{ transform: fromEdge }, { transform: toEdge }], timing);
    let cargo;
    if (from && to && file) {
      const bounds = root.getBoundingClientRect();
      cargo = document.createElement('div');
      const bin = bins.find(entry => source.classList.contains(`pw-${entry.key}`));
      cargo.className = bin ? `pw-cargo pw-bin pw-cargo-bin pw-${bin.key}` : 'pw-cargo';
      cargo.style.setProperty('--n', '0');
      cargo.setAttribute('aria-hidden', 'true');
      cargo.innerHTML = bin ? `${binParts(bin)}<span class="pw-travel-rope">${icon('ranger-hook.png')}</span>` :
        icon(file) + (content ? icon(content, 'pw-carry-scrap') : '');
      root.append(cargo);
      source.style.visibility = 'hidden';
      arrival.style.visibility = 'hidden';
      carriedContents.forEach(node => { node.style.visibility = 'hidden'; });
      if (bin) {
        incoming.querySelector('.pw-dock-line')?.style.setProperty('visibility', 'hidden');
        outgoing.querySelector('.pw-line, .pw-dock-line')?.style.setProperty('visibility', 'hidden');
      }
      const endX = to.left + to.width / 2;
      const endY = to.top + to.height / 2;
      Object.assign(cargo.style, {
        left: `${endX - bounds.left}px`, top: `${endY - bounds.top}px`,
        width: `${to.width}px`, height: `${to.height}px`,
      });
      const startX = from.left + from.width / 2 - endX;
      const startY = from.top + from.height / 2 - endY;
      const scale = from.width / to.width;
      cargo.animate([
        { transform: `translate(${startX}px,${startY}px) scale(${scale})` },
        { transform: 'none' },
      ], timing);
    }
    call(() => {
      cargo?.remove();
      edge.remove();
      outgoing.remove();
      arrival?.style.removeProperty('visibility');
      carriedContents.forEach(node => node.style.removeProperty('visibility'));
      incoming.querySelector('.pw-dock-line')?.style.removeProperty('visibility');
      incoming.inert = false;
      say(nextHint);
      arrive();
    }, duration);
  }

  function lift() {
    state.scene = 'lift';
    state.locked = true;
    render();
    const board = stage();
    const bin = board.querySelector(`[data-drop="${rounds[state.round].load}"]`);
    const file = bins.find(entry => entry.key === bin.dataset.drop).art;
    if (reduce.matches) {
      to('dock');
      return;
    }
    const crane = board.querySelector('.pw-crane');
    const line = crane.querySelector('.pw-line');
    const rect = board.getBoundingClientRect();
    const anchor = center(bin.querySelector('.pw-ring-anchor'));
    const x = (anchor.x - rect.left) / rect.width * 100;
    const lineTop = parseFloat(getComputedStyle(line).top);
    const latch = (anchor.y - rect.top - lineTop) / rect.height * 100;
    const raise = Math.min(14, Math.max(4, latch - 4));
    const travel = 78 - x;
    const railPose = (left, length) => ({ left: `${left}%`, height: `${length}%` });
    const liftPose = dy => `translateY(${dy}cqh)`;
    const hold = { fill: 'both', easing: moveEase };
    const trolley = crane.querySelector('.pw-trolley');
    line.animate([
      { ...railPose(10, 2), offset: 0, easing: moveEase }, { ...railPose(x, 2), offset: .23, easing: moveEase },
      { ...railPose(x, latch), offset: .44 }, { ...railPose(x, latch), offset: .5, easing: moveEase },
      { ...railPose(x, latch - raise), offset: .7, easing: moveEase }, { ...railPose(78, latch - raise), offset: 1 },
    ], { duration: 2690, fill: 'both' });
    trolley.animate([
      {left:'10%',offset:0,easing:moveEase},{left:`${x}%`,offset:.23},{left:`${x}%`,offset:.7,easing:moveEase},{left:'78%',offset:1},
    ], { duration: 2690, fill:'both' });
    bin.animate([
      { transform: 'none', offset: 0 }, { transform: 'none', offset: .5, easing: moveEase },
      { transform: liftPose(-raise), offset: .7, easing: moveEase },
      { transform: `translate(${travel}cqw, ${-raise}cqh)`, offset: 1 },
    ], { duration: 2690, fill: 'both' });
    bin.classList.add('latched');
    sounds('bridge');
    call(() => { react(bin, 'talk', 410); sounds('sort'); }, 1180);
    call(() => {
      board.classList.add('pw-crane-follow');
      bin.classList.add('pw-bin-in-transit');
      board.querySelector(`.pw-shadow-${bin.dataset.drop}`).animate([
        { transform: 'none', opacity: 1 }, { transform: `translateX(${travel}cqw) scale(.8)`, opacity: .24 },
      ], { duration: 780, ...hold });
    }, 1900);
    call(() => to('dock', { source: bin, destination: '.pw-dock-load', file }), 2700);
  }

  function waterEffect(target, key) {
    const effect = document.createElement('div');
    effect.className = `pw-splash pw-splash-${key}`;
    effect.style.cssText = target.style.cssText;
    effect.setAttribute('aria-hidden', 'true');
    effect.innerHTML = '<i></i><i></i><i></i><i></i><i></i>';
    (target.closest('.mf-camera') ?? stage()).append(effect);
  }

  function finishDrop(dest, origin) {
    if (state.locked) return;
    const current = root.querySelector('[data-act="item"]');
    if (!current) return;
    const scene = state.scene;
    const target = dest ? root.querySelector(`[data-drop="${dest}"]`) : null;
    const garden = state.round === 1;
    const expected = scene === 'habitat' ? 'path' : scene === 'sort' ? yardPieces()[state.item][2] :
      scene === 'shop' ? recipes[state.round][state.machine]?.key ?? 'exit' :
      garden ? ['bench','pot','soil','rain',null,'plant'][state.picnic] : ['table',null,'guest','basket'][state.picnic];
    const accepted = dest === expected;
    state.selected = false;
    current.setAttribute('aria-pressed','false');
    current.classList.remove('held');
    current.classList.add('settling');
    if (!target) {
      if (origin && !reduce.matches) {
        const rect = current.getBoundingClientRect();
        const zoom = rect.width / current.offsetWidth;
        current.animate([
          { transform: `translate(${(origin.x - rect.left - rect.width / 2) / zoom}px,${(origin.y - rect.top - rect.height / 2) / zoom}px)` },
          { transform: 'none' },
        ], { duration: 240, easing: moveEase });
      }
      call(() => current.classList.remove('settling'), 245);
      sounds('retry');
      return;
    }
    if (accepted && dest === 'exit') {
      state.locked = true;
      animateToken(current, target, true, origin, 'carry');
      call(() => to('picnic', { source: current, file: rounds[state.round].output, destination: garden ? '.pw-compost-ready' : '.pw-item' }), 455);
      return;
    }
    if (accepted && dest === 'basket') {
      state.locked = true;
      animateToken(current, target, true, origin, 'stow');
      call(() => {
        sounds('paper');
        current.style.visibility = 'hidden';
        const carrier = stage().querySelector('.pw-return-box');
        carrier.insertAdjacentHTML('beforeend', icon('ranger-field-core.webp', 'pw-carry-scrap'));
        Object.assign(state, { round: 1, item: 0, machine: 0, picnic: 0, crank: 0 });
        to('sort', { source: carrier, destination: '.pw-tray', file: tote, content: 'ranger-field-core.webp' });
      }, 455);
      return;
    }
    state.locked = true;
    const mixesWater = dest === 'mix-input' && recipes[state.round][state.machine]?.file === wateringCan;
    const pours = dest === 'plant' || mixesWater;
    const seats = ['path', 'table', 'bench', 'soil', 'press-bed', 'guest', 'rain'].includes(dest);
    if (!accepted) {
      call(() => {
        state.locked = false;
        if (sortingOnly) current.classList.add('sort-returned');
        current.classList.remove('settling', 'held');
        current.getAnimations().forEach(animation => animation.cancel());
        focusAction();
      }, sortingOnly ? yardRejectTime : scene === 'sort' ? 1250 : 630);
      animateToken(current, target, false, origin, pours ? 'pour' : seats ? 'seat' : null);
      react(target, 'reject', sortingOnly ? yardRejectTime : scene === 'sort' ? 1250 : 640);
      sounds(scene === 'sort' ? (sortingOnly ? `yard-spit-${dest}` : 'spit') : 'retry');
      const hint = {
        food: 'This bin takes wet food scraps.',
        paper: 'This bin takes dry paper.',
        reuse: 'This bin saves things you can use again.',
        rock: 'A rock is nonliving. Water the living plant.',
        nest: 'Leave the nest alone. Place the sign on the trail.',
      };
      say(hint[dest] ?? 'Try a different spot.');
      return;
    }
    animateToken(current, target, true, origin, pours ? 'pour' : seats ? 'seat' : null);
    const lesson = {
      food: 'Food scraps can become compost.',
      paper: 'Old paper can be made into new paper.',
      reuse: sortingOnly ? 'This is still useful. We can use it again!' : 'Save that pot. We can use it again!',
    };
    if (scene === 'sort') say(lesson[dest]);
    react(target,'happy',scene === 'sort' ? 1550 : 620);
    if (scene === 'sort') {
      sounds(`${sortingOnly ? 'yard-bite' : 'bite'}-${dest}`);
      if (sortingOnly) {
        call(() => sortingBurst(target, 'bite'), 345);
        call(() => sortingBurst(target, 'celebrate'), 1030);
      }
    }
    else if (pours || dest === 'rain') call(() => { sounds('pour'); waterEffect(target, dest); }, 195);
    else call(() => sounds('sort'), 155);
    if (scene === 'sort') {
      const bin = bins.find(bin => bin.key === dest);
      for (const neighbor of root.querySelectorAll('.pw-yard .pw-bin:not(.happy)')) {
        const other = bins.find(candidate => candidate.key === neighbor.dataset.drop);
        neighbor.style.setProperty('--gaze', Math.sign(bin.x-other.x));
        if (sortingOnly) aimRig(neighbor, Math.sign(bin.x-other.x), .2);
      }
      if (!sortingOnly) {
        call(() => {
          const crumbs = document.createElement('span');
          crumbs.className = 'pw-chew-crumbs';
          crumbs.setAttribute('aria-hidden', 'true');
          crumbs.innerHTML = '<i></i><i></i><i></i><i></i>';
          target.append(crumbs);
        }, 540);
      }
      call(() => {
        for (const neighbor of root.querySelectorAll('.pw-yard .pw-bin:not(.happy)')) react(neighbor, 'watch', 650);
      }, 900);
    }
    if (dest === 'guest') {
      call(() => {
        stage().classList.add('pw-snack');
        current.classList.add('pw-nibbled');
        sounds('crunch');
      }, 260);
    }
    if (dest === 'mix-input' || dest === 'press-bed') {
      call(() => stage().classList.add(dest === 'mix-input' ? (pours ? 'mf-added' : 'mf-leaves-added') : 'mf-deliver-screen'), 185);
    }
    call(() => {
      state.locked = false;
      if (scene === 'sort') {
        state.item++;
        campaign?.onSort(state.item);
        if (!sortingOnly && state.item >= yardPieces().length) return lift();
      } else if (scene === 'shop') {
        state.machine++;
      } else if (scene === 'habitat') {
        state.scene = 'end';
        sounds('bird');
      } else {
        state.picnic++;
      }
      render();
      if (sortingOnly && stage().querySelector('.pw-item')) sounds('yard-bag');
      focusAction();
    }, scene === 'sort' ? 1550 : pours || dest === 'mix-input' ? 900 : dest === 'guest' ? 840 : 580);
  }

  function showCrank(degrees) {
    const board = stage();
    board.style.setProperty('--crank-angle', `${degrees}deg`);
    board.style.setProperty('--crank-progress', Math.min(1, degrees / 330));
    board.classList.toggle('mf-cranking', degrees > 0);
  }

  function advanceCrank(action, degrees) {
    state.crank += degrees;
    showCrank(state.crank);
    if (state.crank >= 330) return work(action);
    sounds('paper');
    say(state.crank < 145 ? 'Keep turning.' : 'A little farther.');
  }

  function work(action) {
    if (state.locked) return;
    if (action === 'tip') {
      const board = stage();
      const round = rounds[state.round];
      state.locked = true;
      board.classList.add('pw-unloading');
      sounds('tip');
      call(() => {
        state.machine = 1;
        to('shop', {
          source: board.querySelector('.pw-dock-scraps'),
          destination: state.round === 0 ? '.mf-raw' : '.mf-fragment-core',
          file: round.input, content: round.second,
        });
      }, 820);
      return;
    }
    if (action === 'close-tap') {
      state.locked = true;
      stage().classList.add('pw-tap-closed');
      sounds('tap-close');
      call(() => {
        state.picnic++;
        state.locked = false;
        render();
        focusAction();
      }, 420);
      return;
    }
    if (action === 'wind') {
      state.picnic = 2;
      sounds('pinwheel');
      render();
      focusAction();
      return;
    }
    state.locked = true;
    const board = stage();
    board.classList.add('working', `mf-action-${action}`);
    sounds({ turn: 'machine-turn', lever: 'press', time: 'clock', stamp: 'workshop-output' }[action]);
    if (action === 'time') board.classList.add('pw-time-passes');
    if (action === 'stamp') board.classList.add('pw-release');
    if (action === 'turn' && state.round === 0) {
      if (!state.crank) board.style.setProperty('--crank-angle', '210deg');
      say('Watch the old paper turn into pulp.');
    }
    if (action === 'lever') say('Squeezing out water makes a new sheet.');
    if (action === 'time') say('Food and leaves take weeks to become compost.');
    call(() => {
      state.machine++;
      state.crank = 0;
      state.locked = false;
      render();
      focusAction();
    }, action === 'time' ? 1400 : action === 'turn' ? 960 : action === 'lever' ? 820 : 960);
  }

  function open(source) {
    Object.assign(state, { round: 0, item: 0, machine: 0, picnic: 0, crank: 0, selected: false });
    music.start();
    if (source) {
      to('sort', { source, destination: '.pw-tray', file: tote, content: 'ranger-field-paper.webp' });
    } else {
      state.scene = 'sort';
      render();
      focusAction();
    }
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (mode === 'edit' || !button) return;
    const action = button.dataset.act;
    if (sortingOnly) {
      music.start();
      campaign?.onInteract?.();
    }
    if (action === 'sound') {
      music.toggle();
      campaign?.onMute?.(music.muted);
      if (music.muted) foley.pause();
      updateToolbar();
      if (!window.lib && parent !== window) parent.postMessage({ source: 'little-world-game', type: 'sound-state', muted: music.muted }, location.origin);
      return;
    }
    if (action === 'fullscreen') {
      const change = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      change.catch(() => {});
      return;
    }
    if (action === 'menu') return run(mode, hosted);
    if (state.locked || performance.now() - lastMove < 115) return;
    keyboard = event.detail === 0;
    if (action === 'continue-harbor') {
      cleanup?.();
      campaign.onFinish();
      return;
    }
    if (action === 'play' || action === 'replay') return open(action === 'replay' ? button : undefined);
    if (action === 'habitat') return to('habitat');
    if (action === 'item') {
      state.selected = !state.selected;
      button.setAttribute('aria-pressed',String(state.selected));
      if (state.selected) sounds('lift');
      if (state.selected && event.detail === 0) root.querySelector('[data-drop]')?.focus();
      return;
    }
    if (button.dataset.drop && state.selected) return finishDrop(button.dataset.drop);
    if (button.dataset.drop && button.classList.contains('pw-bin')) {
      react(button,'talk',550);
      sounds(bins.find(bin => bin.key === button.dataset.drop).voice);
      return;
    }
    if (action === 'turn' || action === 'time') return work(action);
    if (action) work(action);
  }, { signal });

  root.addEventListener('pointerdown', event => {
    const node = event.target.closest('[data-act="item"], .pw-dock-load, .pw-lever, .pw-wheel');
    if (mode === 'edit' || !node || state.locked || drag || event.button !== 0) return;
    if (sortingOnly) music.start();
    keyboard = false;
    drag = { node, id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    if (['turn','time'].includes(node.dataset.act)) {
      drag.center = center(node);
      drag.angle = Math.atan2(event.clientY - drag.center.y, event.clientX - drag.center.x);
      drag.degrees = 0;
    }
  }, { signal });
  document.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    const camera = drag.node.closest('.mf-camera');
    const zoom = camera ? camera.getBoundingClientRect().width / camera.offsetWidth : 1;
    const dx = (event.clientX - drag.x) / zoom;
    const dy = (event.clientY - drag.y) / zoom;
    if (!drag.moved && Math.hypot(dx,dy) < 8) return;
    if (!drag.moved) { drag.moved = true; drag.node.setPointerCapture?.(event.pointerId); sounds('lift'); }
    if (drag.center) {
      const angle = Math.atan2(event.clientY - drag.center.y, event.clientX - drag.center.x);
      const delta = Math.atan2(Math.sin(angle - drag.angle), Math.cos(angle - drag.angle));
      drag.degrees += Math.abs(delta) * 180 / Math.PI;
      drag.angle = angle;
      showCrank(state.crank + drag.degrees);
      return;
    }
    const piece = drag.node.dataset.act === 'item';
    drag.node.classList.toggle('held',piece);
    drag.node.style.setProperty('--dx',`${dx}px`);
    drag.node.style.setProperty('--dy',`${dy}px`);
    drag.node.style.setProperty('--tilt',`${Math.max(-10,Math.min(10,dx * .04))}deg`);
    const turn = `${Math.max(-65,Math.min(130,dx * 1.7 + dy))}deg`;
    drag.node.style.setProperty('--turn', turn);
    if (drag.node.classList.contains('mf-dial')) stage().style.setProperty('--dial-motion', turn);
    if (piece) {
      const destination = pointTarget(event);
      root.querySelectorAll('[data-drop]').forEach(node => node.classList.toggle('over',node === destination));
      for (const bin of root.querySelectorAll('.pw-yard .pw-bin')) {
        const box = bin.getBoundingClientRect();
        const gaze = Math.max(-1, Math.min(1, (event.clientX - box.left - box.width / 2) / (.64 * box.width)));
        const vertical = Math.max(-1, Math.min(1, (event.clientY - box.top - box.height * .49) / (.52 * box.height)));
        bin.style.setProperty('--gaze', gaze);
        bin.style.setProperty('--gaze-y', vertical);
        if (sortingOnly) {
          aimRig(bin, gaze, vertical);
          approachRig(bin, bin === destination, reduce.matches);
        }
      }
    }
  }, { signal });

  function pointTarget(event) {
    return document.elementsFromPoint(event.clientX,event.clientY).map(el => el.closest('[data-drop]')).find(Boolean);
  }

  function center(node) {
    const box = node.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  }

  function pointerEnd(event) {
    if (event.pointerId !== drag?.id) return;
    const moving = drag;
    drag = undefined;
    if (!moving.moved) return;
    lastMove = performance.now();
    if (moving.center) {
      if (event.type === 'pointerup') advanceCrank(moving.node.dataset.act, moving.degrees);
      else showCrank(state.crank);
      return;
    }
    const destination = pointTarget(event);
    root.querySelectorAll('.over').forEach(node => node.classList.remove('over'));
    root.querySelectorAll('.pw-yard .pw-bin').forEach(bin => {
      bin.style.removeProperty('--gaze');
      bin.style.removeProperty('--gaze-y');
      if (sortingOnly) {
        aimRig(bin);
        approachRig(bin, false, reduce.matches);
      }
    });
    const origin = center(moving.node);
    moving.node.classList.remove('held');
    if (moving.node.dataset.act === 'item') moving.node.classList.add('settling');
    for (const name of ['--dx','--dy','--tilt','--turn']) moving.node.style.removeProperty(name);
    stage().style.removeProperty('--dial-motion');
    if (event.type !== 'pointerup') {
      moving.node.classList.remove('settling');
      return;
    }
    if (moving.node.dataset.act === 'item') finishDrop(destination?.dataset.drop,origin);
    else work(moving.node.dataset.act);
  }
  document.addEventListener('pointerup',pointerEnd,{signal});
  document.addEventListener('pointercancel',pointerEnd,{signal});
  document.addEventListener('fullscreenchange', updateToolbar, { signal });

  if (!campaign && !window.lib && parent !== window) {
    window.addEventListener('message',event => {
      if (event.origin !== location.origin || event.source !== parent || event.data?.source !== 'little-world-hub') return;
      if (event.data.type === 'menu') run(mode,hosted);
      if (event.data.type === 'mute' && music.muted !== Boolean(event.data.muted)) {
        music.toggle();
        if (music.muted) foley.pause();
        updateToolbar();
      }
    },{signal});
  }
  let idleActor = 0;
  function idleBeat() {
    if (['title','sort'].includes(state.scene) && !state.locked && !drag && !state.selected) {
      const actor = root.querySelectorAll('.pw-yard .pw-bin')[idleActor++ % bins.length];
      react(actor, 'curious', 1350);
    }
    call(idleBeat, 5200);
  }
  call(idleBeat, 2800);
  cleanup = () => {
    events.abort();
    timers.forEach(clearTimeout);
    music.dispose();
    foley.pause();
  };
  const litterSprites = sortingOnly ? [...new Set(yardPieces().map(([file]) => file))] : [];
  const artwork = sortingOnly ? [sortingStation, sortingCloud, sortingBag, sortingBagFront, ...sortingBoats, ...sortingSpriteFiles, ...litterSprites] : art;
  Promise.all(artwork.map(file => preload(url(file)))).then(async ([hasStation]) => {
    if (sortingOnly) {
      if (hasStation) yardBackground = sortingStation;
      else await preload(url(yardArt));
    }
    if (signal.aborted) return;
    render();
    const coast = root.querySelector('.sort-sea');
    if (coast) animateCoast(coast, coast.previousElementSibling, reduce, signal);
    if (!window.lib && parent !== window) parent.postMessage({source:'little-world-game',type:'ready'},location.origin);
  });
  return {
    stop: cleanup,
    setMuted(muted) {
      if (music.muted !== muted) music.toggle();
      updateToolbar();
    },
  };
}

window.run = run;
if (!window.lib && !document.querySelector('[data-harbor-slot]')) run();
