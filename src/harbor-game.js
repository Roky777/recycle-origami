import { run as runSorting } from './pond-workshop.js';
import { pondSound } from './pond-sound.js';
import { aimRig, attachRig, playRig } from './sorting-yard-rig.js';
import { areas, missionArea, missionLoad, newMission, nextWorkshopStop, readMission, recordCourse, routes, saveMission } from './harbor-missions.js';
import { addSurfaceEffect, workshopScene } from './harbor-factory.js';
import { mountProjectGame, projectGameScene } from './craft-games.js';
import { bindCraft, craftScene } from './harbor-paper-craft.js';
import { installPlaytest } from './harbor-playtest.js';
import { nextPaperCraft, paperCrafts } from './paper-folds.js';
import { bindWorkshop } from './workshop-gesture.js';
import { animateCoast } from './sorting-coast.js';
import { asset, caseScene, cleanupScene, dockScene, gardenScene, picture, toolbar, workshopGallery } from './harbor-view.js';

const sorting = document.querySelector('#rangers');
const stage = document.createElement('main');
stage.id = 'harbor';
stage.setAttribute('aria-label', 'Earth Care Rangers, Harbor Patrol');
sorting.before(stage);
stage.innerHTML = '<section class="hb-scene"></section><div class="hb-actions"></div><p role="status" class="sort-sr-only" aria-live="polite"></p>';
stage.append(sorting);
const scene = stage.querySelector('.hb-scene');
const controls = stage.querySelector('.hb-actions');
const status = stage.querySelector('[role=status]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let storage;
try { storage = window.localStorage; } catch {}
let state = readMission(storage);
const sound = pondSound({ music: asset('harbor-simplicity.mp3'), recorded: true });
let sortingSession;
let busy = false;
let selectedCargo;
let sailing;
let factoryIntro = state.phase === 'factory' && state.step === 0;
let coastEffect;
let drag;
let suppressClickUntil = 0;
let mute = sound.muted;
let keyboard = false;
let playCraft = false;
let galleryGame;
let regularState;
const persist = () => { if (!regularState) saveMission(storage, state); };
const atPaperCraft = () => state.phase === 'factory' && state.route === 'paper' && routes.paper.steps[state.step]?.action === 'craft';
const inCraft = () => state.phase === 'craftbook' || atPaperCraft();
function activeProject() {
  if (galleryGame) return galleryGame;
  if (playCraft && inCraft()) return state.craftKind;
  if (state.phase === 'market') return state.route === 'paper' ? state.craftKind ?? state.crafts.at(-1) ?? 'plane' : state.route;
}


const say = message => { status.textContent = message; };
const send = (type, extra = {}) => {
  if (parent !== window) parent.postMessage({ source: 'little-world-game', type, ...extra }, location.origin);
};
const wait = ms => new Promise(resolve => setTimeout(resolve, reduced.matches ? Math.min(ms, 30) : ms));
const boxCenter = element => {
  const box = element.getBoundingClientRect();
  return [box.left + box.width / 2, box.top + box.height / 2];
};

function render({ focus = keyboard } = {}) {
  persist();
  stage.dataset.phase = state.phase;
  stage.dataset.route = state.route ?? '';
  if (state.phase === 'sort') {
    coastEffect?.abort();
    coastEffect = undefined;
    scene.hidden = controls.hidden = true;
    sorting.hidden = false;
    if (!sortingSession) {
      sortingSession = runSorting('play', {}, {
        item: state.sorted,
        pieces: missionLoad(state),
        onInteract() { sound.start(); },
        onMute(muted) {
          mute = muted;
          if (sound.muted !== muted) sound.toggle();
        },
        onSort(item) { state.sorted = item; persist(); },
        onFinish() {
          sortingSession = undefined;
          state.phase = 'dock';
          render({ focus: true });
        },
      });
      sortingSession.setMuted(mute);
    }
    return;
  }

  sorting.hidden = true;
  scene.hidden = controls.hidden = false;
  const project = activeProject();
  const [html, message] = project ? projectGameScene(project, Boolean(galleryGame) || state.phase === 'craftbook', state.records[project]) : state.phase === 'case' ? caseScene(state) :
    state.phase === 'clean' ? cleanupScene(state) :
    state.phase === 'dock' ? dockScene(state, selectedCargo, sailing) :
    inCraft() ? craftScene(state) :
    state.phase === 'factory' ? workshopScene(state, factoryIntro) :
    state.phase === 'build' ? workshopGallery(state) : gardenScene(state);
  const previousBackground = scene.querySelector('.hb-background');
  const previousSea = scene.querySelector('.hb-ocean');
  const previousAir = scene.querySelector('.hb-air');
  const previousFerry = scene.querySelector('.hb-ferry:not(.hb-loaded)');
  const previousTrack = scene.querySelector('.hb-search-track');
  scene.innerHTML = html;
  const background = scene.querySelector('.hb-background');
  if (previousBackground?.src === background.src) {
    background.replaceWith(previousBackground);
    if (previousSea && coastEffect) scene.querySelector('.hb-ocean')?.replaceWith(previousSea);
    if (previousAir) scene.querySelector('.hb-air')?.replaceWith(previousAir);
  }
  const sea = scene.querySelector('canvas.hb-ocean');
  if (sea !== previousSea || !coastEffect) {
    coastEffect?.abort();
    coastEffect = undefined;
    if (sea) {
      coastEffect = new AbortController();
      animateCoast(sea, scene.querySelector('.hb-background'), reduced, coastEffect.signal, sea.dataset.water);
    }
  }
  const floatingFerry = scene.querySelector('.hb-ferry:not(.hb-loaded)');
  if (previousFerry && floatingFerry) floatingFerry.replaceWith(previousFerry);
  const track = scene.querySelector('.hb-search-track');
  if (track && previousTrack && previousBackground?.src === background.src) {
    for (const name of ['aria-valuemax', 'aria-valuenow', 'aria-valuetext', 'style']) previousTrack.setAttribute(name, track.getAttribute(name));
    previousTrack.querySelector('span').textContent = track.querySelector('span').textContent;
    track.replaceWith(previousTrack);
  }
  controls.innerHTML = toolbar(mute);
  say(message);
  scene.querySelectorAll('[data-rig]').forEach(node => attachRig(node.parentElement));
  if (project) mountProjectGame(scene.querySelector('[data-project-game]'), key => sound.cue(key), run => {
    const improved = recordCourse(state, project, run);
    if (improved) persist();
    return improved;
  });
  else if (inCraft()) bindCraft(scene, state, advanceFold, key => sound.cue(key));
  const workbench = scene.querySelector('.hf-surface');
  if (workbench) bindWorkshop(workbench, {
    level: state.loadout.paper,
    complete: () => work(),
    cue: key => sound.cue(key),
    wrong: () => { sound.cue('retry'); say('Try the other material.'); },
  });
  if (focus) (scene.querySelector('.hb-litter, .hb-forward') ?? scene.querySelector('button:not([disabled])'))?.focus({ preventScroll: true });
}

function animate(element, frames, duration) {
  if (!element || reduced.matches) return;
  return element.animate(frames, { duration, easing: 'cubic-bezier(.2,.62,.35,1)', fill: 'both' });
}

function burst(x, y, count = 11, kind = 'star') {
  if (reduced.matches) return;
  const bounds = stage.getBoundingClientRect();
  for (let i = 0; i < count; i++) {
    const dot = new Image();
    dot.src = asset(`beach-fx-${i % 5 === 0 ? 'glint' : kind}.png`);
    dot.alt = '';
    dot.className = 'hb-spark';
    dot.style.left = `${x - bounds.left}px`;
    dot.style.top = `${y - bounds.top}px`;
    stage.append(dot);
    const angle = i * 2.4, distance = 22 + bounds.height * (.035 + i % 5 * .013);
    const flight = animate(dot, [
      { transform: 'scale(.35)', opacity: 0 },
      { transform: `translate(${Math.cos(angle) * distance * .6}px,${Math.sin(angle) * distance * .6 - 13}px) scale(1)`, opacity: 1, offset: .35 },
      { transform: `translate(${Math.cos(angle) * distance}px,${Math.sin(angle) * distance + 18}px) scale(.25)`, opacity: 0 },
    ], 525 + (i % 5) * 32);
    flight?.finished.then(() => dot.remove(), () => dot.remove());
  }
}

function travel(element, destination, duration, scale = .47, origin) {
  if (!element || !destination || reduced.matches) return;
  const [x, y] = boxCenter(element);
  const [toX, toY] = boxCenter(destination);
  const bounds = stage.getBoundingClientRect();
  const box = element.getBoundingClientRect();
  const flyer = element.cloneNode(true);
  flyer.removeAttribute('style');
  flyer.removeAttribute('id');
  flyer.removeAttribute('data-hb');
  flyer.setAttribute('aria-hidden', 'true');
  flyer.className = element.classList.contains('hb-cargo') ? 'hb-flyer hb-flyer-bin' : 'hb-flyer';
  Object.assign(flyer.style, { left: `${(origin?.[0] ?? x) - bounds.left}px`, top: `${(origin?.[1] ?? y) - bounds.top}px`, width: `${box.width}px`, height: `${box.height}px` });
  stage.append(flyer);
  const dx = toX - (origin?.[0] ?? x), dy = toY - (origin?.[1] ?? y);
  const motion = animate(flyer, [
    { transform: 'none', opacity: 1 },
    { transform: `translate(${dx * .58}px,${dy * .58 - 20}px) rotate(12deg) scale(.95)`, opacity: 1, offset: .54 },
    { transform: `translate(${dx}px,${dy}px) rotate(-6deg) scale(${scale})`, opacity: .15 },
  ], duration);
  motion?.finished.then(() => flyer.remove(), () => flyer.remove());
}

function advanceFold() {
  const craft = paperCrafts[state.craftKind];
  if (!inCraft() || !craft || state.craftStep >= craft.folds.length) return;
  state.craftStep++;
  if (state.craftStep === craft.folds.length && !state.crafts.includes(state.craftKind)) state.crafts.push(state.craftKind);
  sound.cue(state.craftStep === craft.folds.length ? 'workshop-output' : 'paper');
  render({ focus: keyboard });
}

async function work(button) {
  const step = routes[state.route].steps[state.step];
  const surface = scene.querySelector('.hf-surface');
  if (!step || !surface || busy) return;
  busy = true;
  const place = surface.querySelector('.hf-material') ?? surface.querySelector('.hf-contact');
  if (button && step.source) travel(button, place, 310, .52);
  const commitMaterial = addSurfaceEffect(surface, step, state.route);
  sound.cue(step.cue === 'machine-turn' ? 'factory-stir' : step.cue);
  if (step.action === 'time') say('Days and nights pass. The compost takes weeks to mature.');
  await wait(step.action === 'time' ? 1150 : 310);
  commitMaterial();
  if (step.action === 'fold' || step.action === 'plant') burst(...boxCenter(surface.querySelector('.hf-material')), 8, 'glint');
  await wait(235);
  state.step++;
  busy = false;
  render();
}

function endFactoryIntro() {
  const introState = state;
  wait(1120).then(() => {
    if (state !== introState || !factoryIntro || state.phase !== 'factory') return;
    factoryIntro = false;
    render();
  });
}

async function board(origin) {
  if (!selectedCargo) {
    sound.cue('ferry-bell');
    say('Pick a bin first, then ring the bell to send it aboard.');
    const first = scene.querySelector('.hb-cargo');
    first?.classList.add('hb-hint');
    return;
  }
  busy = true;
  const bin = scene.querySelector(`[data-hb="cargo-${selectedCargo}"]`);
  const docked = scene.querySelector('.hb-cargo-anchor');
  travel(bin, docked, 385, .64, origin);
  if (bin) bin.style.visibility = 'hidden';
  sound.cue('ferry-bell');
  sound.cue('lift');
  await wait(390);
  sailing = selectedCargo;
  render();
  const loaded = scene.querySelector('.hb-deck-bin');
  if (loaded) {
    aimRig(loaded, 1, -.3);
    playRig(loaded, 'happy', 840, reduced.matches);
  }
  sound.cue('ferry-hull');
  sound.cue('ferry-depart');
  await wait(990);
  state.route = sailing;
  state.step = 0;
  state.phase = 'factory';
  factoryIntro = true;
  sailing = selectedCargo = undefined;
  busy = false;
  render();
  endFactoryIntro();
}

async function pickup(index, button, origin) {
  const { pieces, required } = missionArea(state);
  if (state.picked.includes(index) || !pieces[index]) return;
  busy = true;
  const bag = scene.querySelector('.hb-bag');
  travel(button, bag, 265, .35, origin);
  button.style.visibility = 'hidden';
  sound.cue('yard-bag');
  await wait(245);
  state.picked.push(index);
  const done = index < required && state.picked.filter(piece => piece < required).length === required;
  busy = false;
  render();
  const refilled = scene.querySelector('.hb-bag');
  burst(...boxCenter(refilled), done ? 16 : 4);
  if (done) sound.cue('sort');
}

async function action(button, origin) {
  if (!button) return;
  const key = button.dataset.hb;
  if (key === 'fullscreen') {
    (document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen()).catch(() => {});
    return;
  }
  if (key === 'sound') {
    sound.toggle();
    mute = sound.muted;
    controls.innerHTML = toolbar(mute);
    send('sound-state', { muted: mute });
    controls.querySelector('[data-hb=sound]')?.focus({ preventScroll: true });
    return;
  }
  if (busy) return;
  sound.start();
  if (key === 'case') {
    busy = true;
    stage.classList.add('hb-case-chase');
    sound.cue('pinwheel');
    say('The wind swept the fair supplies toward the beach. Let’s bring back something we can make.');
    const rescue = scene.querySelector('.hb-fair-task');
    if (rescue) travel(rescue, scene.querySelector('.hb-bag'), 410, .38);
    await wait(510);
    stage.classList.remove('hb-case-chase');
    state.phase = 'clean';
    busy = false;
    render();
    return;
  }
  if (key === 'gull') {
    animate(button, [{ transform: 'none' }, { transform: 'translateY(-40%) rotate(8deg)' }, { transform: 'none' }], 480);
    sound.cue('bird');
    say('Let the gull stay on the beach. Pick up the litter around it.');
    return;
  }
  if (key === 'clue') {
    const found = scene.querySelector('.hb-litter');
    if (found) {
      state.clueUsed = true;
      persist();
      scene.querySelector('.hb-unaided')?.remove();
      found.classList.remove('hb-litter-clue');
      void found.offsetWidth;
      found.classList.add('hb-litter-clue');
      sound.cue('pinwheel');
      say(found.getAttribute('aria-label'));
    }
    return;
  }
  if (key.startsWith('pick-')) return pickup(Number(key.slice(5)), button, origin);
  if (key.startsWith('cargo-')) {
    const newCargo = key.slice(6);
    if (newCargo === selectedCargo || origin) {
      selectedCargo = newCargo;
      return board(origin);
    }
    selectedCargo = newCargo;
    render();
    const bin = scene.querySelector(`[data-hb="${key}"]`);
    playRig(bin, 'curious', 660, reduced.matches);
    sound.cue('lift');
    if (keyboard) scene.querySelector('.hb-bell')?.focus({ preventScroll: true });
    return;
  }
  if (key === 'board') return board();
  if (key === 'workshop-assist') {
    if (!keyboard) return;
    if (button.dataset.incorrect) {
      sound.cue('retry');
      say('Try the other material.');
      return;
    }
    return work(button);
  }
  if (key === 'work') return work(button);
  if (key === 'craft-book' && state.phase === 'festival') {
    state.phase = 'craftbook';
    state.craftKind = null;
    state.craftStep = 0;
    render({ focus: true });
    return;
  }
  if (key === 'craft-make-sheet' && state.phase === 'craftbook' && nextPaperCraft(state.crafts)) {
    Object.assign(state, { paperPractice: true, phase: 'factory', route: 'paper', step: 0, craftKind: null, craftStep: 0 });
    factoryIntro = true;
    render({ focus: true });
    endFactoryIntro();
    return;
  }
  if (key.startsWith('craft-') && inCraft()) {
    if (key.startsWith('craft-pick-')) {
      if (button.disabled) return;
      state.craftKind = key.slice(11);
      state.craftStep = 0;
    } else if (key === 'craft-fold') {
      if (keyboard) advanceFold();
      return;
    } else if (key === 'craft-back') {
      state.craftStep = Math.max(0, state.craftStep - 1);
    } else if (key === 'craft-retry') {
      state.craftStep = 0;
    } else if (key === 'craft-play') {
      playCraft = true;
    } else if (key === 'craft-done' && state.phase === 'craftbook') {
      state.phase = 'festival';
    }
    render({ focus: true });
    return;
  }
  if (key === 'forward') {
    if (state.phase === 'clean' && state.litterVersion < 3 && state.area < areas.length - 1) {
      state.area++;
      state.picked = [];
    } else state.phase = state.phase === 'clean' ? 'sort' : 'market';
    sound.cue('connection');
    render({ focus: true });
    return;
  }
  if (key.startsWith('gallery-') && state.phase === 'festival') {
    galleryGame = key.slice(8);
    render({ focus: true });
    return;
  }
  if (key === 'project-replay' && activeProject()) {
    render({ focus: true });
    return;
  }
  if (key === 'project-continue' && activeProject()) {
    if (galleryGame) galleryGame = undefined;
    else if (state.paperPractice) {
      Object.assign(state, { paperPractice: false, phase: 'craftbook', craftKind: null, craftStep: 0 });
    } else if (state.phase !== 'craftbook') {
      if (!state.paid.includes(state.route)) state.paid.push(state.route);
      state.phase = 'build';
      state.built[state.route] ??= 0;
    }
    playCraft = false;
    render({ focus: true });
    return;
  }
  if (key === 'next-project' && nextWorkshopStop(state)) {
    sound.cue('connection');
    render({ focus: true });
    return;
  }
  if (key.startsWith('garden-')) {
    const kind = key.slice(7);
    const prop = button.querySelector(kind === 'paper' ? '.hb-pinwheel-blade' : 'img');
    const currentKit = state.built[kind];
    const bath = kind === 'reuse' && currentKit === 1;
    if (kind === 'paper') {
      prop.getAnimations().forEach(animation => animation.cancel());
      animate(prop, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(1080deg)' }], 2250);
    } else animate(prop, [
      { transform: 'none' },
      { transform: 'translateY(-12%) rotate(-7deg)' },
      { transform: 'rotate(6deg)' },
      { transform: 'none' },
    ], 650);
    if (kind === 'reuse' && !bath) animate(scene.querySelector('.hb-returning-gull'), [
      { transform: 'none' }, { transform: 'translate(-7cqw,12cqh) rotate(-15deg)' }, { transform: 'none' },
    ], 720);
    burst(...boxCenter(button), bath ? 12 : 7, bath ? 'puff' : 'glint');
    sound.cue(bath ? 'splash' : kind === 'paper' ? 'pinwheel' : 'bird');
    return;
  }
  if (key === 'replay') {
    stage.classList.remove('hb-badge-home');
    state = newMission({ ...state.owned, ...state.built }, state.flags, state);
    render({ focus: true });
  }
}

stage.addEventListener('click', event => {
  if (performance.now() < suppressClickUntil) return;
  const button = event.target.closest('button[data-hb]');
  if (button) keyboard = event.detail === 0;
  action(button);
});
stage.addEventListener('pointerdown', event => {
  const node = event.target.closest('.hb-litter, .hb-cargo');
  if (busy || drag || !node || event.button !== 0) return;
  keyboard = false;
  drag = { node, id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
});
stage.addEventListener('pointermove', event => {
  if (event.pointerId !== drag?.id) return;
  const x = event.clientX - drag.x, y = event.clientY - drag.y;
  if (!drag.moved && Math.hypot(x, y) < 7) return;
  if (!drag.moved) {
    drag.node.setPointerCapture?.(event.pointerId);
    drag.node.classList.add('hb-held');
    drag.moved = true;
  }
  drag.node.style.setProperty('--move-x', `${x}px`);
  drag.node.style.setProperty('--move-y', `${y}px`);
});
function endDrag(event) {
  if (event.pointerId !== drag?.id) return;
  const { node, moved } = drag;
  drag = undefined;
  if (!moved) return;
  const origin = boxCenter(node);
  node.classList.remove('hb-held');
  for (const css of ['--move-x', '--move-y', '--twist']) node.style.removeProperty(css);
  suppressClickUntil = performance.now() + 160;
  if (event.type !== 'pointerup') return;
  const target = scene.querySelector(node.classList.contains('hb-litter') ? '.hb-bag' :
    '.hb-ferry');
  if (!target) return;
  const box = target.getBoundingClientRect();
  const margin = stage.clientHeight * .045;
  if (event.clientX >= box.left - margin && event.clientX <= box.right + margin &&
      event.clientY >= box.top - margin && event.clientY <= box.bottom + margin) return action(node, origin);
  animate(node, [{ transform: `translate(${event.clientX - boxCenter(node)[0]}px,${event.clientY - boxCenter(node)[1]}px)` }, { transform: 'none' }], 200);
}
document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', endDrag);
window.addEventListener('message', event => {
  if (event.origin !== location.origin || event.source !== parent || event.data?.source !== 'little-world-hub') return;
  if (event.data.type === 'mute') {
    mute = Boolean(event.data.muted);
    if (sound.muted !== mute) sound.toggle();
    sortingSession?.setMuted(mute);
    controls.innerHTML = toolbar(mute);
  }
  if (event.data.type === 'menu') {
    if (busy) return;
    // The hub's menu command refreshes the current saved stop.
    sortingSession?.stop();
    sortingSession = undefined;
    selectedCargo = undefined;
    render({ focus: true });
  }
});
for (const file of [...areas.map(area => area.art), ...Object.values(routes).map(route => route.art),
  ...new Set(missionLoad(state).map(([file]) => file)),
  ...['paper','food','reuse','pulper','planting'].map(kind => `harbor-overhead-${kind}.webp`),
  'harbor-gull.png', 'harbor-police-badge.png', 'harbor-ferry.png', 'beach-kraft-bag.png',
  'harbor-seed-tray.png', 'harbor-sprout-tray.png', 'harbor-fair-opening.webp', 'harbor-race-channel.webp']) {
  const image = new Image();
  image.src = asset(file);
}
function switchPlaytestState(next, intro, play, gallery) {
  sortingSession?.stop();
  sortingSession = selectedCargo = sailing = drag = undefined;
  suppressClickUntil = 0;
  state = next;
  factoryIntro = intro;
  playCraft = play;
  galleryGame = gallery;
  render({ focus: true });
  if (factoryIntro) endFactoryIntro();
}

render();
if (factoryIntro) endFactoryIntro();
installPlaytest(stage, {
  jump({ state: testState, intro, play }) {
    if (busy) return false;
    regularState ??= { state, intro: factoryIntro, play: playCraft, gallery: galleryGame };
    switchPlaytestState(testState, intro, play);
    return true;
  },
  resume() {
    if (busy || !regularState) return false;
    const regular = regularState;
    regularState = undefined;
    switchPlaytestState(regular.state, regular.intro, regular.play, regular.gallery);
    return true;
  },
});
send('ready');
