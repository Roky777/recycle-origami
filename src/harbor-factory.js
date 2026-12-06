import { asset, at, harborBackdrop, mark, picture } from './harbor-view.js';
import { routes } from './harbor-missions.js';

const sides = {
  paper: { x: 23, y: 45, name: 'Paper mill' },
  food: { x: 19, y: 49, name: 'Compost shed' },
  reuse: { x: 20, y: 54, name: 'Reuse workshop' },
};

const cues = {
  load: 'Drop it into the tray',
  water: 'Pour a little water',
  crank: 'Swirl the mixture',
  screen: 'Spread it across the screen',
  press: 'Roll out the water',
  dry: 'Start the warm air',
  fold: 'Fold in the corners',
  choice: 'Choose what goes here',
  time: 'Let days and nights pass',
  wash: 'Rub away the dirt',
  plant: 'Set the seedling in the pot',
};

const spread = [[39,38],[50,36],[61,38],[61,52],[50,53],[39,52],[39,65],[50,67],[61,65]];
const scrub = [[46,37],[57,40],[43,49],[53,51],[58,56],[49,62]];
const fold = [[41,39],[59,39],[59,64],[41,64]];
const zonesByMode = { spread, scrub, fold };
const toolsByMode = {
  stir: ['harbor-pulp-scoop.png', 78, 65, 13, 'Grab the mixing scoop'],
  spread: ['harbor-pulp-scoop.png', 78, 65, 13, 'Grab the pulp scoop'],
  sift: ['harbor-compost-sieve.png', 50, 51, 30, 'Grab the sieve handle'],
  roll: ['harbor-paper-roller.png', 38, 51, 20, 'Grab the roller'],
  scrub: ['harbor-sponge.png', 76, 65, 13, 'Grab the sponge'],
};

function modeFor(step, kind) {
  if (step.options || step.action === 'load' || step.action === 'plant' || step.action === 'fill-tray') return 'transfer';
  if (step.action === 'screen') return kind === 'food' ? 'sift' : 'spread';
  return { water:'pour', crank:'stir', press:'roll', fold:'fold', wash:'scrub' }[step.action];
}

function grip(file, x, y, size, label, extra = '', incorrect = false) {
  return `<button type="button" class="hf-sprite hf-tool ${extra}" data-hb="workshop-assist" data-workshop-grip
    data-home-x="${x}" data-home-y="${y}" ${incorrect ? 'data-incorrect' : ''}
    style="${at(x,y,size)}" aria-label="${label}">${picture(file)}</button>`;
}

function overheadMaterial(file, kind) {
  if (kind !== 'reuse') return file;
  if (file === 'harbor-litter-pot.png') return 'harbor-pot-overhead.png';
  return file === 'harbor-planter.png' ? 'harbor-planter-overhead.png' : file;
}

function prop(file, x, y, size, classes = '') {
  return `<div class="hf-sprite ${classes}" style="${at(x,y,size)}">${picture(file)}</div>`;
}

const iconFor = { dry: 'dry', time: 'time', water: 'wash', load: 'down', plant: 'down' };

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
    return [`${plate}<div class="hf-finish">${picture(overheadMaterial(route.product, state.route))}</div>
      <button type="button" class="hb-place hb-key hb-forward hb-hint" style="${at(90,83,7)}" data-hb="forward" aria-label="Play with your finished craft">${mark('arrow')}</button>
      <div class="hf-caption">${route.produced}</div>`,
    `${route.produced} is ready. Play with the project you made.`];
  }

  const mode = modeFor(step, state.route);
  const zones = zonesByMode[mode];
  const showMaterial = step.before !== step.source && mode !== 'sift' && !(state.route === 'reuse' && step.options);
  const workSurface = showMaterial ? prop(overheadMaterial(step.before, state.route), 50, 51, state.route === 'reuse' ? 29 : 31, 'hf-material') :
    '<div class="hf-contact" aria-hidden="true"></div>';
  const marks = zones?.map(([x,y], i) => mode === 'fold'
    ? `<button type="button" class="hf-zone hf-fold-corner" data-hb="workshop-assist" data-workshop-grip data-x="${x}" data-y="${y}" style="${at(x,y,8)};--corner-turn:${i * 90}deg" aria-label="Fold corner ${i + 1}"><i></i></button>`
    : `<span class="hf-zone hf-physical-mark" data-x="${x}" data-y="${y}" style="${at(x,y,9)}" aria-hidden="true">
        ${mode === 'scrub' ? '<i class="hf-dirt"></i><i class="hf-suds"></i>' : '<i class="hf-fiber"></i>'}</span>`).join('');
  const tool = toolsByMode[mode];
  const toolMarkup = tool ? grip(tool[0], tool[1], tool[2], tool[3], tool[4]) : '';
  const options = step.options?.map(([file,label,correct], i) => {
    const art = state.route === 'reuse' ? 'harbor-grabber.png' : '';
    return grip(file, 75 + i * 12, 73, 10, `Pick up ${label.toLowerCase()}`, `hf-ingredient ${art ? 'hf-grab-item' : ''}`, !correct);
  }).join('');
  const source = step.source ? grip(step.source, 77, 68, 12, step.label, 'hf-ingredient') : '';
  const caption = {
    sift: 'Shake the sieve side to side',
    spread: 'Drag the scoop to spread the pulp',
    stir: 'Move the scoop around the vat',
    scrub: 'Drag the sponge across the dirt',
    roll: 'Pull the roller across the sheet',
    fold: 'Drag each corner to the middle',
    pour: 'Hold the jug over the middle',
    transfer: step.action === 'fill-tray' ? 'Drag finished compost into the carton to mix with potting soil' : step.options ? state.route === 'reuse' ? 'Pick the intact pot and move it to the middle' : 'Drag the dry leaves into the tray'
      : step.action === 'plant' ? 'Pick up the seedling and set it into the pot' : 'Pick it up and drop it in the middle',
  }[mode] || cues[step.action];
  return [`${plate}<div class="hf-surface hf-${step.action} hf-mode-${mode ?? 'switch'}" data-workshop-action="${step.action}" ${mode ? `data-gesture="${mode}"` : ''}>
    ${mode === 'sift' ? `<div class="hf-sieved-heap" aria-hidden="true"></div>
      <div class="hf-sift-grains" aria-hidden="true">${Array.from({ length: 8 }, (_, i) =>
        `<i style="--i:${i};--scatter:${(i - 3.5) * 1.45}cqw"></i>`).join('')}</div>` : ''}
    ${workSurface}${marks || ''}${toolMarkup}${options || source}
    ${mode === 'transfer' || mode === 'pour' ? '<i class="hf-drop-outline" aria-hidden="true"></i>' : ''}
    ${mode === 'pour' ? '<i class="hf-live-stream" aria-hidden="true"></i>' : ''}
    ${mode === 'roll' ? '<i class="hf-rolled-sheen" aria-hidden="true"></i>' : ''}
    ${mode ? '<div class="hf-gesture-meter" aria-hidden="true"><i></i></div>' :
      `<button type="button" class="hf-action hb-key hb-hint" data-hb="work" aria-label="${step.label}">${mark(iconFor[step.action] || 'down')}</button>`}
  </div>
  <div class="hf-caption">${caption}</div>
  <div class="hf-steps" aria-hidden="true">${route.steps.map((_, i) => `<i class="${i <= state.step ? 'hf-visited' : ''}" style="--hue:${route.hue}"></i>`).join('')}</div>`, step.label];
}

export function addSurfaceEffect(surface, step, kind) {
  surface.classList.add('hf-resolving');
  let material = surface.querySelector('.hf-material');
  if (!material) {
    surface.querySelector('.hf-contact')?.remove();
    surface.insertAdjacentHTML('afterbegin', prop(overheadMaterial(step.after, kind), 50, 51, kind === 'reuse' ? 29 : 31, 'hf-material hf-added'));
    material = surface.querySelector('.hf-material');
  }
  if (step.action === 'time') surface.insertAdjacentHTML('afterbegin', '<div class="hf-time-lapse"><i></i><i></i></div>');
  if (['water', 'dry', 'wash', 'press', 'screen'].includes(step.action)) {
    surface.insertAdjacentHTML('beforeend', `<div class="hf-reaction" aria-hidden="true">${Array.from({ length: 9 }, (_, i) =>
      `<i style="--i:${i};--drift:${(i - 4) * 1.2}cqw"></i>`).join('')}</div>`);
  }
  return () => {
    if (material.isConnected) material.querySelector('img').src = asset(overheadMaterial(step.after, kind));
  };
}
