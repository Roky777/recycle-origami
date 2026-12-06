import { areas, cargoKeys, litterPiece, missionArea, routes } from './harbor-missions.js';
import { paperCrafts, paperFigure } from './paper-folds.js';
import { binRig, scrapRig } from './sorting-yard-rig.js';

export const asset = file => new URL(`../assets/${file}`, import.meta.url).href;
export const picture = (file, classes = '') => `<img class="${classes}" src="${asset(file)}" alt="" draggable="false">`;
export const at = (x, y, size) => `--x:${x}%;--y:${y}%;--size:${size}%`;

const paths = {
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  down: '<path d="M12 4v15m-6-6 6 6 6-6"/>',
  bell: '<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7m4 10a2 2 0 0 0 4 0"/>',
  speaker: '<path d="M4 9h4l5-4v14l-5-4H4zm12-1a6 6 0 0 1 0 8m2-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="M4 9h4l5-4v14l-5-4H4zm12 0 5 6m0-6-5 6"/>',
  full: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
  crank: '<path d="M19 8a8 8 0 1 0 0 8m1-13v6h-6"/>',
  screen: '<path d="M4 9h16l-3 6H7L4 9zm3 9h.1m5 2h.1m5-2h.1M8 12h8"/>',
  press: '<path d="M5 5h14M12 5v7m-4-4 4 4 4-4M6 15h12v4H6z"/>',
  dry: '<path d="M3 8h10q4 0 4-3m-9 7h11q3 0 2-3M3 16h12q4 0 3 3"/>',
  fold: '<path d="m5 5 14 3-3 12-11-3zM5 5l7 10 7-7m-7 7 4 5"/>',
  time: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
  wash: '<path d="M12 3C9 8 6 11 6 15a6 6 0 0 0 12 0c0-4-3-7-6-12zm-3 12q0 2 2 3"/>',
  sail: '<path d="m4 16 3 4h11l3-4H4zm8-3V3l6 10h-6z"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
};
export const mark = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;

function prop(file, x, y, size, classes = '') {
  return `<div class="hb-place hb-prop ${classes}" style="${at(x, y, size)}">${picture(file)}</div>`;
}

function control(action, label, contents, x, y, size, classes = '') {
  return `<button type="button" class="hb-place ${classes}" style="${at(x, y, size)}" data-hb="${action}" aria-label="${label}">${contents}</button>`;
}

const backgroundWater = {
  'harbor-shore.webp': 'cove', 'harbor-quay.webp': 'quay', 'harbor-garden.webp': 'garden',
  'harbor-mill.webp': 'mill', 'harbor-compost.webp': 'compost', 'harbor-reuse.webp': 'reuse',
  'harbor-overhead-reuse.webp': 'washbasin', 'harbor-overhead-pulper.webp': 'pulper',
};
export const harborBackdrop = (file, camera = '') => {
  const water = backgroundWater[file];
  const outdoor = ['cove', 'quay', 'garden'].includes(water);
  return picture(file, `hb-background ${camera}`) +
    (water ? `<canvas class="hb-ocean hb-water-${water}" data-water="${water}" aria-hidden="true"></canvas>` : '') +
    `<div class="hb-air hb-air-${water}" aria-hidden="true">${outdoor ? picture('beach-coastal-cloud.png') : ''}<i></i><i></i><i></i></div>`;
};
const backdrop = harborBackdrop;
const forward = label => control('forward', label, mark('arrow'), 91, 85, 7, 'hb-key hb-forward hb-hint');
const ferry = (route, loaded = false) => `<div class="hb-ferry${loaded ? ' hb-loaded' : ''}">${picture('harbor-ferry.png')}
  <i class="hb-cargo-anchor"></i>${loaded ? `<div class="hb-deck-bin">${binRig(route, asset)}</div>` : ''}</div>`;

const gardenPositions = { paper: [75, 60, 8], food: [56, 75, 8], reuse: [28, 72, 13] };
function builds(state, interactive = false) {
  const garden = { ...state.owned, ...state.built };
  return Object.entries(garden).filter(([key]) => key !== 'paper' || !state.crafts.length).map(([key, option]) => {
    const kit = routes[key].upgrades[option];
    const classes = `hb-built ${kit.paint ? 'hb-paint-' + kit.paint : ''}`;
    const art = key === 'paper' ? picture('harbor-pinwheel-stake.png') + picture('harbor-pinwheel-blade.png', 'hb-pinwheel-blade') : picture(kit.sprite);
    return (interactive ? control('garden-' + key, `Play with your ${kit.name.toLowerCase()}`, art, ...gardenPositions[key], classes) :
      prop(kit.sprite, ...gardenPositions[key], classes)) +
      (kit.paint === 'cluster' ? prop(kit.sprite, 60, 74, 8, 'hb-built hb-flower-sibling') : '');
  }).join('') + (Object.hasOwn(garden, 'reuse') ? prop('harbor-planter.png', 43.8, 82.8, 7, 'hb-built') : '') +
    (state.flags ? prop('harbor-festival-flags.png', 60, 37, 24, 'hb-built hb-festival-flags') : '');
}

export function toolbar(muted) {
  return `<div class="hb-toolbar">
    ${document.fullscreenEnabled ? `<button class="hb-key" data-hb="fullscreen" aria-label="Full screen">${mark('full')}</button>` : ''}
    <button class="hb-key" data-hb="sound" aria-label="${muted ? 'Unmute' : 'Mute'}" aria-pressed="${muted}">${mark(muted ? 'mute' : 'speaker')}</button>
  </div>`;
}

export function caseScene() {
  return [`${backdrop('harbor-fair-opening.webp')}
    <div class="hb-fair-story"><h1>Save the Craft Fair</h1><p>A gust scattered the supplies.<br>Let’s make something from what we find.</p></div>
    ${prop('harbor-gull.png', 65, 39, 16, 'hb-gull hb-fair-gull')}
    ${prop('beach-kraft-bag.png', 80, 82, 15, 'hb-bag')}
    ${control('case', 'Catch the scrap of paper and start the beach cleanup',
      picture(litterPiece('sheet')[0]) + '<span>Catch the paper</span>', 54, 70, 16, 'hb-fair-task')}`,
  'The wind scattered the craft fair supplies. Catch a piece of paper to start the beach cleanup.'];
}

export function cleanupScene(state) {
  const area = missionArea(state);
  const total = area.pieces.length;
  const count = state.picked.length;
  const coreCount = state.picked.filter(index => index < area.required).length;
  const bonusCount = count - coreCount;
  const finished = coreCount === area.required;
  const bonusTotal = total - area.required;
  const meterLabel = state.litterVersion === 4 ?
    (finished ? `${count} / ${total} cleaned` : `${coreCount} / ${area.required}`) :
    bonusTotal ? `${coreCount} / ${area.required} · +${bonusCount} / ${bonusTotal}` : `${count} / ${total}`;
  const goal = {paper:'Find paper to make the first fair toy.',food:'Find scraps for the fair’s seed tray.',reuse:'Find a pot for the fair’s planter.'}[area.route];
  const pieces = area.pieces.map(([key, x, y, size = 5, turn = 0, pose = 'flat'], index) => {
    const [file, label] = litterPiece(key);
    if (state.picked.includes(index)) return '';
    return `<button type="button" class="hb-place hb-litter hb-litter-${pose}" style="${at(x, y, size)};--litter-turn:${turn}deg;--litter-visual:${size}cqw" data-hb="pick-${index}" aria-label="Pick up ${label.toLowerCase()}">${scrapRig(file, asset)}</button>`;
  }).join('');
  const bagStock = state.picked.slice(-3).map(index => scrapRig(litterPiece(area.pieces[index][0])[0], asset)).join('');
  const [bagX, bagY] = area.bag;
  return [`${backdrop(area.art)}
    ${state.litterVersion === 4 ? `<div class="hb-hunt-goal">${finished ? 'Workshop bag ready' : goal}</div>` : ''}
    <div class="hb-search-meter">
      <div class="hb-search-track" role="progressbar" aria-label="Litter collected" aria-valuetext="${coreCount} of ${area.required} main finds${bonusTotal ? ` and ${bonusCount} of ${bonusTotal} extra finds` : ''}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${count}" style="--filled:${count / total * 100}%">
        <i></i><span aria-hidden="true">${meterLabel}</span>
      </div>
      ${count === total ? '' : '<button class="hb-search-clue" type="button" data-hb="clue" aria-label="Show a hint for one hidden item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="5.5"/><path d="m14 14 5 5"/></svg></button>'}
      ${state.litterVersion === 3 && !state.clueUsed ? `<span class="hb-unaided" aria-label="Scout challenge: find all main pieces without the magnifier" title="Find all main pieces without the magnifier">${finished ? '✓ Scout challenge' : 'Scout challenge'}</span>` : ''}
    </div>
    ${prop('beach-kraft-bag.png', bagX, bagY, 15, 'hb-bag')}
    ${bagStock ? `<div class="hb-place hb-prop hb-bag-stock" style="${at(bagX, bagY - 4, 9.4)}" aria-hidden="true">${bagStock}</div>` : ''}
    ${prop('beach-kraft-bag-lip.png', bagX, bagY, 15, 'hb-bag-lip')}
    ${pieces}${state.area === 1 ? control('gull', 'Watch the gull', picture('harbor-gull.png'), 18, 41, 9, 'hb-gull hb-decoy') : ''}

    ${finished ? forward('Take this bag to the sorting bins') : ''}`,
    finished ? `${area.name} is clean. Tap the arrow to move on.${count < total ? ' Or look for the remaining litter to finish cleaning this spot.' : ''}` : `${area.name}. Tap or drag the litter into the paper bag. ${area.required - coreCount} main pieces left.`];
}

export function dockScene(state, selected, sailing) {
  const inactive = state.litterVersion >= 3 ? [missionArea(state).route] : cargoKeys.filter(key => !Object.hasOwn(state.built, key));
  const loaders = inactive.map((key, i) => {
    const x = [16, 32, 47][i];
    if (sailing === key) return '';
    return control(`cargo-${key}`, `Choose cargo for the ${routes[key].name}`, binRig(key, asset), x, 78, 15,
      `hb-cargo ${selected === key ? 'hb-selected' : ''}`);
  }).join('');
  return [`${backdrop('harbor-quay.webp')}${ferry(sailing, Boolean(sailing))}
    ${loaders}
    ${sailing ? '' : control('board', selected ? `Load the ${routes[selected].name} bin aboard` : 'Ring the ferry bell',
      picture('harbor-bell.png'), 68, 73, 8, selected ? 'hb-bell hb-hint' : 'hb-bell')}
    ${selected && !sailing ? prop(routes[selected].input, 78, 40, 8, 'hb-route-icon') : ''}`,
  selected ? `Send this bin to the ${routes[selected].name}. Tap the bell or drag the bin aboard.` :
    state.litterVersion >= 3 ? `Load the bin for the ${routes[inactive[0]].name}.` :
      'Choose a sorting bin to send its materials to a workshop.'];
}

export function gardenScene(state) {
  let overlay;
  let message;
  if (state.phase === 'festival') {
    overlay = `<div class="hb-fair-open">The Craft Fair is open!</div>
      ${prop('harbor-festival-flags.png', 51, 45, 43, 'hb-celebrate')}
      ${prop('harbor-gull.png', 36, 39, 12, 'hb-gull hb-returning-gull')}
      ${state.crafts.length ? control('craft-book', 'Open the paper craft book', '<span>Paper crafts</span>', 16, 36, 16, 'hb-key hb-forward hb-next-patrol hb-gallery-shortcut') : ''}
      ${control('gallery-food', 'Play the seed nursery', '<span>Seed nursery</span>', 17, 60, 16, 'hb-key hb-forward hb-next-patrol hb-gallery-shortcut')}
      ${control('gallery-reuse', 'Play with the reused planter', '<span>Planter game</span>', 83, 60, 16, 'hb-key hb-forward hb-next-patrol hb-gallery-shortcut')}
      <a class="hb-music-credit" href="https://www.scottbuckley.com.au/library/simplicity/" target="_blank" rel="noopener noreferrer">Music by Scott Buckley · CC BY 4.0</a>
      ${control('replay', 'Start another cleanup patrol with your upgrades', mark('crank') + '<span>Next patrol</span>', 91, 86, 12, 'hb-key hb-forward hb-next-patrol hb-hint')}`;
    message = 'The Craft Fair is open. Your recycled paper toys, seed tray, and reused planter helped bring it back. Open your paper craft book to fold or play again. You can start another cleanup patrol.';
  }
  return [`${backdrop(areas[0].art)}${builds(state, state.phase === 'festival')}${overlay}`, message];
}

export function workshopGallery(state) {
  const paper = paperCrafts[state.craftKind ?? state.crafts.at(-1)];
  const complete = cargoKeys.every(key => state.paid.includes(key));
  const projects = [
    ['food','Food scraps','Compost seed tray',picture('harbor-sprout-tray.png')],
    ['paper','Old paper',paper?.name ?? 'Folded paper craft',paper ? paperFigure(paper) : picture('ranger-paper-offcut.webp')],
    ['reuse','Old flowerpot','Reused planter',picture('harbor-planter.png')],
  ];
  const cards = projects.map(([key, material, name, art]) => `<article ${state.paid.includes(key) ? '' : 'class="hb-gallery-pending"'}>
    ${art}<small>${material}</small><strong>${name}</strong>${state.paid.includes(key) ? '<span>✓ Made and played</span>' : '<span>Upcoming project</span>'}
    </article>`).join('');
  return [`${backdrop('harbor-overhead-planting.webp')}<section class="hb-gallery">
    <h2>Craft Fair preparations</h2><div>${cards}</div></section>
    ${control('next-project', complete ? 'Return to the garden' : 'Start the next cleanup', mark('arrow'), 93, 85, 6.5, 'hb-key hb-forward')}`,
  complete ? 'All three workshop projects are ready.' : 'Project complete. Follow the trail to your next cleanup.'];
}
