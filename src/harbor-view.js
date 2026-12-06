import { areas, cargoKeys, litterPiece, missionArea, nextFairOrder, routes } from './harbor-missions.js';
import { paperCrafts, paperFigure } from './paper-folds.js';
import { binRig, scrapRig } from './sorting-yard-rig.js';

export const asset = file => new URL(`../assets/${file}`, import.meta.url).href;
export const picture = (file, classes = '') => `<img class="${classes}" src="${asset(file)}" alt="" draggable="false">`;
export const at = (x, y, size) => `--x:${x}%;--y:${y}%;--size:${size}%`;

const iconArt = {
  play:'harbor-welcome-painted-play.png', crank:'harbor-welcome-painted-retry.png',
  arrow:'harbor-ui-arrow.png', back:'harbor-ui-arrow.png', up:'harbor-ui-arrow.png', down:'harbor-ui-arrow.png',
  check:'harbor-ui-check.png', search:'harbor-ui-search.png', dry:'harbor-ui-dry.png', time:'harbor-ui-time.png', wash:'harbor-ui-wash.png',
  paper:'harbor-ui-paper.png', device:'harbor-ui-device.png', lock:'harbor-ui-lock.png', hand:'harbor-ui-hand.png',
};
export const uiIcon = name => picture(iconArt[name], `hb-ui-icon hb-ui-${name}`);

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
const forward = label => control('forward', label, uiIcon('arrow'), 91, 85, 7, 'hb-key hb-forward hb-hint');
const ferry = (route, loaded = false) => `<div class="hb-ferry${loaded ? ' hb-loaded' : ''}">${picture('harbor-ferry.png')}
  <i class="hb-cargo-anchor"></i>${loaded ? `<div class="hb-deck-bin">${binRig(route, asset)}</div>` : ''}</div>`;

export function toolbar({ masterMuted, voiceMuted, musicLevel, soundPanelOpen }) {
  const icon = name => picture(`harbor-welcome-${name}.png`, 'hb-sound-icon');
  return `<div class="hb-toolbar">
    <button class="hb-key hb-listen" data-hb="listen" aria-label="Hear what to do" data-guide-muted="${voiceMuted || masterMuted}">${picture('harbor-welcome-painted-listen.png', 'hb-painted-control')}</button>
    <button class="hb-key" data-hb="sound" aria-label="Sound settings" data-muted="${masterMuted}" aria-expanded="${soundPanelOpen}" aria-controls="hb-sound-panel">${picture('harbor-welcome-painted-speaker.png', 'hb-painted-control')}</button>
    <section id="hb-sound-panel" class="hb-sound-panel" aria-label="Sound settings" ${soundPanelOpen ? '' : 'hidden'}>
      <button type="button" data-hb="master-mute" aria-label="Mute all sound" aria-pressed="${masterMuted}">
        ${icon('speaker')}<span>Sound</span><span class="hb-voice-state">${masterMuted ? 'Off' : 'On'}</span>
      </button>
      <label class="hb-volume">${icon('music')}<span>Music</span>
        <input type="range" min="0" max="100" step="5" value="${musicLevel}" aria-label="Music volume">
      </label>
      <button type="button" data-hb="voice-mute" aria-label="Mute guide voice" aria-pressed="${voiceMuted}">
        ${icon('listen')}<span>Voice</span><span class="hb-voice-state">${voiceMuted ? 'Off' : 'On'}</span>
      </button>
    </section>
  </div>`;
}

export function caseScene() {
  return [`${backdrop('harbor-fair-opening.webp')}
    <div class="hb-fair-story"><h1>Craft Fair</h1></div>
    ${prop('harbor-gull.png', 65, 39, 16, 'hb-gull hb-fair-gull')}
    ${prop('beach-kraft-bag.png', 80, 82, 15, 'hb-bag')}
    ${control('case', 'Catch the scrap of paper and start the beach cleanup',
      picture(litterPiece('sheet')[0]) + uiIcon('hand'), 54, 70, 16, 'hb-fair-task')}`,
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
    (finished ? `${count} / ${total}` : `${coreCount} / ${area.required}`) :
    bonusTotal ? `${coreCount} / ${area.required} · +${bonusCount} / ${bonusTotal}` : `${count} / ${total}`;
  const goal = {paper:'Find paper for the fair.',food:'Find scraps for the seed tray.',reuse:'Find a pot to plant in.'}[area.route];
  const pieces = area.pieces.map(([key, x, y, size = 5, turn = 0, pose = 'flat'], index) => {
    const [file, label] = litterPiece(key);
    if (state.picked.includes(index)) return '';
    return `<button type="button" class="hb-place hb-litter hb-litter-${pose}" style="${at(x, y, size)};--litter-turn:${turn}deg;--litter-visual:${size}cqw" data-hb="pick-${index}" aria-label="Pick up ${label.toLowerCase()}">${scrapRig(file, asset)}</button>`;
  }).join('');
  const bagStock = state.picked.slice(-3).map(index => scrapRig(litterPiece(area.pieces[index][0])[0], asset)).join('');
  const [bagX, bagY] = area.bag;
  return [`${backdrop(area.art)}
    <div class="hb-search-meter">
      <div class="hb-search-track" role="progressbar" aria-label="Litter collected" aria-valuetext="${coreCount} of ${area.required} main finds${bonusTotal ? ` and ${bonusCount} of ${bonusTotal} extra finds` : ''}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${count}" style="--filled:${count / total * 100}%">
        <i></i><span aria-hidden="true">${meterLabel}</span>
      </div>
      ${count === total ? '' : `<button class="hb-search-clue" type="button" data-hb="clue" aria-label="Show a hint for one hidden item">${uiIcon('search')}</button>`}
      ${state.litterVersion === 3 && !state.clueUsed ? `<span class="hb-unaided" aria-label="Scout challenge: find all main pieces without the magnifier" title="Find all main pieces without the magnifier">${uiIcon(finished ? 'check' : 'search')}</span>` : ''}
    </div>
    ${prop('beach-kraft-bag.png', bagX, bagY, 15, 'hb-bag')}
    ${bagStock ? `<div class="hb-place hb-prop hb-bag-stock" style="${at(bagX, bagY - 4, 9.4)}" aria-hidden="true">${bagStock}</div>` : ''}
    ${prop('beach-kraft-bag-lip.png', bagX, bagY, 15, 'hb-bag-lip')}
    ${pieces}${state.area === 1 ? control('gull', 'Watch the gull', picture('harbor-gull.png'), 18, 41, 9, 'hb-gull hb-decoy') : ''}

    ${finished ? forward('Take this bag to the sorting bins') : ''}`,
    finished ? `${area.name} is clean. Tap the arrow to move on.${count < total ? ' Or look for the remaining litter to finish cleaning this spot.' : ''}` : `${goal || area.name} Tap litter to put it in the bag.`];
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

export function fairScene(state) {
  const next = nextFairOrder(state);
  const paper = paperCrafts[state.crafts.at(-1)];
  const projects = [
    ['paper', 'Paper crafts', paper ? paperFigure(paper) : paperFigure(paperCrafts.plane), 'craft-book', 'Fold and play'],
    ['food', 'Seed nursery', picture('harbor-sprout-tray.png'), 'gallery-food', 'Play nursery'],
    ['reuse', 'Reused planter', picture('harbor-planter.png'), 'gallery-reuse', 'Play planter'],
  ];
  const cards = projects.map(([kind, title, art, action, label]) => {
    const made = state.paid.includes(kind);
    const ready = made || state.fairProjects.includes(kind) || (kind === 'paper' && state.crafts.length);
    return `<article class="hb-fair-card ${ready ? 'hb-fair-ready' : ''}">
      <div class="hb-fair-art">${art}</div><strong>${title}</strong>
      ${ready ? `<button type="button" data-hb="${action}" aria-label="${label}">${uiIcon('play')}</button>` :
        `<span aria-label="${next?.route === kind ? 'Up next' : 'Locked'}">${uiIcon(next?.route === kind ? 'arrow' : 'lock')}</span>`}
    </article>`;
  }).join('');
  const complete = !next;
  const nextLabel = complete ? 'Start a new cleanup' : `Clean up the ${next.name.toLowerCase()}`;
  const instruction = complete
    ? 'All three projects are ready. Play one again or start a new cleanup.'
    : `Next stop · ${next.name}. Collect material for the ${next.route === 'food' ? 'seed nursery' : next.route === 'reuse' ? 'planter' : 'paper workshop'}.`;
  return [`${backdrop('harbor-fair-opening.webp')}
    <section class="hb-fair-board" aria-label="Craft Fair">
      <header><h1>Craft Fair</h1><span aria-label="${state.paid.length} of 3 made this round">${state.paid.length} / 3</span></header>
      <div class="hb-fair-cards">${cards}</div>
      <footer>
      <button class="hb-forward" type="button" aria-label="${nextLabel}" data-hb="${complete ? 'replay' : 'next-project'}">
        ${picture('beach-kraft-bag.png')}<span>${next?.name === 'Community garden' ? 'Garden' : next?.name === 'Ferry quay' ? 'Quay' : next ? 'Beach' : 'Clean up'}</span>${uiIcon('arrow')}
      </button></footer>
    </section>
    <a class="hb-music-credit" href="https://www.scottbuckley.com.au/library/simplicity/" target="_blank" rel="noopener noreferrer" aria-label="Music by Scott Buckley, CC BY 4.0" title="Music by Scott Buckley · CC BY 4.0">ⓘ</a>`, instruction];
}
