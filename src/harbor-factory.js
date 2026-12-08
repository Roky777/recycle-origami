import { overheadCan, waterNozzle } from './workshop-water.js';
import { at, harborBackdrop, picture, uiIcon } from './harbor-view.js';
import { millSheet, routes } from './harbor-missions.js';

const sides = {
  paper: { x: 23, y: 45, name: 'Paper mill' },
  food: { x: 19, y: 49, name: 'Compost shed' },
  reuse: { x: 20, y: 54, name: 'Reuse workshop' },
};

const cues = {
  dry: 'Dry',
  time: 'Wait',
  rinse: 'Rinse',
};

const spread = [[39,38],[50,36],[61,38],[61,52],[50,53],[39,52],[39,65],[50,67],[61,65]];
const scrub = [[47,39],[54,41],[43,50],[51,51],[57,55],[49,63]];
const zonesByMode = { spread, scrub };
const toolsByMode = {
  stir: ['harbor-pulp-scoop.png', 78, 65, 13, 'Grab the mixing scoop'],
  spread: ['harbor-pulp-scoop.png', 78, 65, 13, 'Grab the pulp scoop'],
  sift: ['harbor-compost-sieve.png', 50, 39, 26, 'Grab the sieve handle'],
  roll: ['harbor-paper-roller.png', 38, 51, 20, 'Grab the roller'],
  scrub: ['harbor-sponge.png', 76, 65, 13, 'Grab the sponge'],
};

function modeFor(step, kind) {
  if (step.options || ['load', 'plant', 'fill-tray', 'fill-pot'].includes(step.action)) return 'transfer';
  if (step.action === 'screen') return kind === 'food' ? 'sift' : 'spread';
  if (['water', 'soak', 'water-plant'].includes(step.action)) return 'pour';
  return { crank:'stir', press:'roll', wash:'scrub', 'drain-sheet':'lift', 'clear-sieve':'pick-twig' }[step.action];
}

function grip(file, x, y, size, label, extra = '', incorrect = false) {
  return `<button type="button" class="hf-sprite hf-tool ${extra}" data-hb="workshop-assist" data-workshop-grip
    data-home-x="${x}" data-home-y="${y}" ${incorrect ? 'data-incorrect' : ''}
    style="${at(x,y,size)}" aria-label="${label}">${picture(file)}${file === overheadCan ? waterNozzle : ''}</button>`;
}

function overheadMaterial(file, kind) {
  if (kind !== 'reuse') return file;
  if (file === 'harbor-litter-pot.png') return 'harbor-pot-overhead.png';
  return file === 'harbor-planter.png' ? 'harbor-planter-overhead.png' : file;
}

function prop(file, x, y, size, classes = '') {
  return `<div class="hf-sprite ${classes}" style="${at(x,y,size)}">${picture(file)}</div>`;
}

// The dashed path stays visible with sound off and on reduced motion.
function gestureGuide(mode) {
  const routes = {
    stir: [75,64,50,39,'M75 64Q64 62 62 51Q62 38 50 38Q39 38 39 51Q39 64 50 64Q61 64 63 53'],
    spread: [75,64,40,38,'M75 64Q65 42 44 38L60 38 60 53 40 53 40 66 60 66'],
    sift: [39,39,66,39,'M34 39H68'],
    roll: [36,51,64,51,'M36 51H64'],
    scrub: [76,64,48,42,'M76 64 53 61 44 51 57 44 47 39'],
    pour: [79,67,60,44,'M79 67Q68 65 60 44'],
    lift: [50,68,50,43,'M50 68V42'],
    'pick-twig': [53,41,82,55,'M53 41Q68 39 82 55'],
  };
  const [x,y,tx,ty,path] = routes[mode] ?? [79,67,50,51,'M79 67Q65 68 50 51'];
  const marker = mode === 'sift' ? ' marker-start="url(#hf-gesture-arrow)"' : '';
  return `<div class="hf-gesture-guide" aria-hidden="true">
    <svg class="hf-guide-path" viewBox="0 0 100 100" preserveAspectRatio="none"><defs>
      <marker id="hf-gesture-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="m0 0 8 4-8 4 2-4z" fill="#fff2b9"/>
      </marker></defs><path d="${path}" marker-end="url(#hf-gesture-arrow)"${marker}/></svg>
    <i style="--from-x:${x}%;--from-y:${y}%;--to-x:${tx}%;--to-y:${ty}%">${uiIcon('hand')}</i>
  </div>`;
}

const iconFor = { dry: 'dry', time: 'time', rinse: 'wash' };
const soil = '<i class="hf-soil"></i>';
const twig = '<i class="hf-twig"></i>';
const leaf = 'factory-leaves.png';
const apple = 'harbor-litter-core.png';

function pile(file, kind, classes = '') {
  if (!file) return '<div class="hf-contact" aria-hidden="true"></div>';
  const image = name => picture(name);
  const paper = ['drained-sheet', 'pressed-sheet', 'dry-sheet', millSheet].includes(file);
  let content = '';
  if (paper) {
    content = '<i class="hf-paper-fibers"></i><i class="hf-paper-water"></i>';
  } else if (file === 'soaked-paper') {
    content = `<div class="hf-torn-paper">${Array.from({length:7}, (_, i) =>
      `<i style="--piece:${i}">${image(routes.paper.input)}</i>`).join('')}</div>`;
  } else if (['apple-and-leaves', 'damp-scraps', 'mixed-scraps'].includes(file)) {
    content = `<div class="hf-scraps">${image(leaf)}${image(apple)}${image(leaf)}${image(apple)}</div>`;
  } else if (['coarse-compost', 'sifted-compost', 'fine-compost'].includes(file)) {
    content = soil + (file === 'coarse-compost' ? twig + '<i class="hf-chip"></i>' : '');
  } else if (file === 'filled-pot') {
    content = image('harbor-pot-soil-top.png');
  } else if (file === routes.reuse.product) {
    content = image('harbor-pot-planted-top.png') + '<i class="hf-wet-soil"></i>';
  } else if (file === 'soapy-pot') {
    content = image(overheadMaterial(routes.reuse.input, kind)) + '<i class="hf-pot-foam"></i>';
  } else {
    content = image(overheadMaterial(file, kind));
  }
  const shape = paper ? 'hf-paper-sheet' : '';
  const name = file === millSheet ? 'wet-sheet' : file.replace(/\.\w+$/, '');
  return `<div class="hf-sprite hf-material ${shape} hf-stage-${name} ${classes}" style="${at(50,51,kind === 'reuse' ? 26 : 31)}">${content}</div>`;
}

export function workshopScene(state, intro) {
  const route = routes[state.route];
  const step = route.steps[state.step];
  const shot = sides[state.route];
  if (intro) {
    return [`${harborBackdrop(route.art)}
      <div class="hf-intro-focus" style="--focus-x:${shot.x}%;--focus-y:${shot.y}%"></div>
      ${prop(route.input, shot.x, shot.y, 9, 'hf-intro-ingredient')}
      <div class="hf-caption">${shot.name}</div>`, `Arriving at the ${shot.name.toLowerCase()}.`];
  }

  const overhead = step?.action === 'fill-tray' || (state.route === 'food' && !step) ? 'harbor-overhead-planting.webp' :
    state.route === 'paper' && (step?.slot ?? 2) === 0 ? 'harbor-overhead-pulper.webp' :
    state.route === 'reuse' && (step?.slot ?? 2) > 0 ? 'harbor-overhead-planting.webp' :
    `harbor-overhead-${state.route}.webp`;
  const plate = harborBackdrop(overhead, 'hf-overhead');
  if (!step) {
    return [`${plate}${pile(route.product,state.route)}
      <button type="button" class="hb-place hb-key hb-forward hb-hint" style="${at(90,83,7)}" data-hb="forward" aria-label="Play with your finished craft">${uiIcon('arrow')}</button>
      <div class="hf-complete-mark" aria-hidden="true">${uiIcon('check')}</div>`,
    `${route.produced} is ready. Play with the project you made.`];
  }

  const mode = modeFor(step, state.route);
  const zones = zonesByMode[mode];
  const workSurface = step.action === 'fill-tray' ? `<div class="hf-sprite hf-material hf-carton" style="${at(50,51,28)}">
    ${picture('harbor-seed-tray.png')}${'<i></i>'.repeat(6)}</div>` :
    mode === 'sift' ? '<div class="hf-contact" aria-hidden="true"></div>' :
    pile(step.before, state.route);
  const marks = zones?.map(([x,y]) =>
    `<span class="hf-zone hf-physical-mark" data-x="${x}" data-y="${y}" style="${at(x,y,9)}" aria-hidden="true">
      ${mode === 'scrub' ? '<i class="hf-dirt"></i><i class="hf-suds"></i>' : '<i class="hf-fiber"></i>'}
    </span>`).join('');
  const tool = toolsByMode[mode];
  const toolMarkup = tool ? grip(tool[0], tool[1], tool[2], tool[3], tool[4]) :
    mode === 'lift' || mode === 'pick-twig' ?
      `<button type="button" class="hf-sprite hf-tool hf-process-grip" data-hb="workshop-assist" data-workshop-grip
        style="${mode === 'lift' ? at(50,68,9) : at(53,40,12)}" aria-label="${step.label}">
        ${mode === 'lift' ? 'Lift ↑' : twig}</button>` : '';
  const options = step.options?.map(([file,label,correct], i) => {
    const art = state.route === 'reuse' ? 'harbor-grabber.png' : '';
    return grip(file, 75 + i * 12, 73, 10, `Pick up ${label.toLowerCase()}`, `hf-ingredient ${art ? 'hf-grab-item' : ''}`, !correct);
  }).join('');
  const source = mode === 'pour' ? grip(overheadCan, 79, 67, 16, step.label, 'hf-ingredient hf-can') :
    step.source ? grip(step.source, 79, 67, 12, step.label, 'hf-ingredient') : '';
  const siftScreen = mode === 'sift' || step.action === 'clear-sieve';
  const sieveContents = mode === 'sift' ? `<div class="hf-sieve-residue" aria-hidden="true">${twig}</div>` : '';
  const effect = step.action === 'screen' && state.route === 'paper' ? pile(millSheet, state.route, 'hf-spread-sheet') :
    step.action === 'crank' && state.route === 'paper' ? pile('harbor-pulp.png', state.route, 'hf-stirred-pulp') :
    step.action === 'crank' ? pile('mixed-scraps', state.route, 'hf-stirred-pulp') : '';
  const pulpMask = mode === 'spread' ? `<svg class="hf-mask-definition" aria-hidden="true">
    <defs><mask id="hf-pulp-coverage" maskContentUnits="objectBoundingBox" style="mask-type:alpha">
    ${spread.map(([x,y]) => `<ellipse cx="${(x - 32.5) / 35}" cy="${(y - 29) / 44}" rx=".24" ry=".24" fill="white" opacity="0"/>`).join('')}
    </mask></defs></svg>` : '';
  const caption = {
    sift: 'Shake the sieve left and right.',
    lift: 'Pull the mesh handle up to let the water drip out.',
    'pick-twig': 'Drag the twig out of the mesh and into the right tray.',
    spread: 'Drag the scoop to cover the mesh.',
    stir: 'Guide the scoop around the drum.',
    scrub: 'Rub the sponge over every dirt spot.',
    roll: 'Push the roller across the whole sheet.',
    pour: step.action === 'water-plant' ? 'Hold the spout over the soil beside the seedling.' : 'Drag the spout over the middle to pour.',
    transfer: {
      'fill-tray': 'Drag compost into the egg carton.',
      'fill-pot': 'Drag potting soil into the pot.',
      plant: 'Set the seedling in the middle of the soil.',
      choice: state.route === 'reuse' ? 'Drag the pot without a crack.' : 'Drag in the dry leaves.',
    }[step.action] ?? step.label + '.',
  }[mode] ?? cues[step.action] + '.';
  return [`${plate}<div class="hf-surface hf-${step.action} hf-mode-${mode ?? 'switch'}" data-workshop-action="${step.action}" ${mode ? `data-gesture="${mode}"` : ''}>
    ${siftScreen ? `<div class="hf-sieved-heap" aria-hidden="true">${soil}</div>
      ${mode === 'sift' ? '' : prop('harbor-compost-sieve.png', 50, 39, 26, 'hf-resting-sieve')}
      ${sieveContents}
      <div class="hf-sift-grains" aria-hidden="true">${Array.from({ length: 18 }, (_, i) =>
        `<i style="--i:${i};--scatter:${(i % 7 - 3) * 1.75}cqw"></i>`).join('')}</div>` : ''}
    ${workSurface}${pulpMask}${effect}${marks || ''}${toolMarkup}${options || source}
    ${mode === 'pick-twig' ? `<span class="hf-twig-drop" aria-hidden="true">${uiIcon('crank')}</span>` : ''}
    ${mode === 'transfer' || mode === 'pour' ? '<i class="hf-drop-outline" aria-hidden="true"></i>' : ''}
    ${mode === 'pour' || step.action === 'rinse' ? '<i class="hf-live-stream" aria-hidden="true"></i>' : ''}
    ${mode === 'lift' ? '<i class="hf-lift-drips" aria-hidden="true"></i>' : ''}
    ${mode === 'roll' ? '<i class="hf-rolled-sheen" aria-hidden="true"></i>' : ''}
    ${mode && !step.options ? gestureGuide(mode) : ''}
    ${mode ? '<div class="hf-gesture-meter" aria-hidden="true"><i></i></div>' :
      `<button type="button" class="hf-action hb-key" data-hb="work" aria-label="${step.label}">${uiIcon(iconFor[step.action])}<span class="sort-sr-only">${cues[step.action]}</span></button>`}
  </div>
  <div class="hf-steps" aria-hidden="true">${route.steps.map((_, i) => `<i class="${i <= state.step ? 'hf-visited' : ''}" style="--hue:${route.hue}"></i>`).join('')}</div>`, mode ? caption : step.label + '.'];
}

export function workshopResultArt(state) {
  const step = routes[state.route].steps[state.step];
  return step ? pile(step.after, state.route) : '';
}

export function addSurfaceEffect(surface, step, kind) {
  surface.classList.add('hf-resolving');
  const after = pile(step.after, kind, 'hf-after-material');
  surface.insertAdjacentHTML('beforeend', after);
  if (step.action === 'time') {
    surface.insertAdjacentHTML('beforeend', '<div class="hf-time-lapse" aria-hidden="true"><i></i><i></i></div>');
  } else if (['drain-sheet', 'dry', 'press', 'fill-pot', 'fill-tray', 'plant'].includes(step.action)) {
    surface.insertAdjacentHTML('beforeend', `<div class="hf-reaction" aria-hidden="true">${Array.from({ length: 12 }, (_, i) =>
      `<i style="--i:${i};--drift:${(i - 5) * 1.4}cqw"></i>`).join('')}</div>`);
  }
  return step.action === 'time' ? 2600 : ['drain-sheet', 'dry', 'clear-sieve', 'fill-pot', 'fill-tray', 'rinse'].includes(step.action) ? 1050 : 770;
}
