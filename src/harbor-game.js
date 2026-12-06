import { positionWater } from './workshop-water.js';
import { run as runSorting, sortingArtwork } from './pond-workshop.js';
import { imageSources, imagesReady, waitForImages } from './scene-images.js';
import { pondSound } from './pond-sound.js';
import { aimRig, attachRig, playRig } from './sorting-yard-rig.js';
import { areas, missionArea, missionLoad, newMission, nextFairOrder, nextWorkshopStop, readMission, recordCourse, routes, saveMission } from './harbor-missions.js';
import { addSurfaceEffect, workshopResultArt, workshopScene } from './harbor-factory.js';
import { mountProjectGame, projectGameScene } from './craft-games.js';
import { bindCraft, craftScene } from './harbor-paper-craft.js';
import { installPlaytest } from './harbor-playtest.js';
import { nextPaperCraft, paperCrafts } from './paper-folds.js';
import { bindWorkshop } from './workshop-gesture.js';
import { animateCoast } from './sorting-coast.js';
import { asset, caseScene, cleanupScene, dockScene, fairScene, picture, toolbar } from './harbor-view.js';

const sorting = document.querySelector('#rangers');
const welcome = sorting.querySelector('.hb-welcome');
const stage = document.createElement('main');
stage.id = 'harbor';
stage.setAttribute('aria-label', 'Earth Care Rangers, Harbor Patrol');
sorting.before(stage);
stage.innerHTML = '<section class="hb-scene"></section><div class="hb-actions"></div><p role="status" class="sort-sr-only" aria-live="polite"></p>';
stage.append(sorting, welcome);
stage.insertAdjacentHTML('beforeend', `<div class="hb-scene-wait" hidden>
  <div role="status"><i aria-hidden="true"></i><span>Loading</span></div>
  <button type="button" class="hb-key" data-hb="retry-scene" hidden>Retry</button>
</div>`);
const sceneWait = stage.querySelector('.hb-scene-wait');
const sceneRetry = sceneWait.querySelector('button');
const scene = stage.querySelector('.hb-scene');
const controls = stage.querySelector('.hb-actions');
const status = stage.querySelector('[role=status]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let storage;
try { storage = window.localStorage; } catch {}
let state = readMission(storage);
const musicKey = 'earth-care-rangers:music-level';
const voiceKey = 'earth-care-rangers:voice-muted';
let musicLevel = 45;
let voiceMuted = false;
try {
  const saved = storage?.getItem(musicKey);
  if (saved !== null && saved !== undefined && Number.isFinite(Number(saved))) {
    musicLevel = Math.max(0, Math.min(100, Math.round(Number(saved) / 5) * 5));
  }
  voiceMuted = storage?.getItem(voiceKey) === 'true';
} catch {}
let soundPanelOpen = false;
const maxMusicVolume = .24;
const sound = pondSound({ music: asset('harbor-simplicity.mp3'), recorded: true,
  musicVolume: musicLevel / 100 * maxMusicVolume });
let sortingSession;
let started = false;
let busy = false;
let transitioning = false;
let retryScene;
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
let hasInteracted = false;
let lastGuidance = '';
const persist = () => { if (!regularState) saveMission(storage, state); };
const atPaperCraft = () => state.phase === 'factory' && state.route === 'paper' && routes.paper.steps[state.step]?.action === 'craft';
const inCraft = () => state.phase === 'craftbook' || atPaperCraft();
const atFair = () => state.phase === 'build' || state.phase === 'festival';
const fairPhase = () => state.paid.length === 3 ? 'festival' : 'build';
function activeProject() {
  if (galleryGame) return galleryGame;
  if (playCraft && inCraft()) return state.craftKind;
  if (state.phase === 'market') return state.route === 'paper' ? state.craftKind ?? state.crafts.at(-1) ?? 'plane' : state.route;
}


const speak = message => {
  if (mute || voiceMuted || !window.speechSynthesis || !message) return;
  window.speechSynthesis.cancel();
  const line = new SpeechSynthesisUtterance(message);
  line.lang = 'en';
  line.rate = .84;
  window.speechSynthesis.speak(line);
};
function say(message, aloud = false) {
  status.textContent = message;
  if (aloud && hasInteracted) speak(message);
}
function guide(message) {
  say(message, message !== lastGuidance);
  lastGuidance = message;
}
stage.addEventListener('pointerdown', () => { hasInteracted = true; }, { capture: true });
stage.addEventListener('keydown', () => { hasInteracted = true; }, { capture: true });
const send = (type, extra = {}) => {
  if (parent !== window) parent.postMessage({ source: 'little-world-game', type, ...extra }, location.origin);
};
const wait = ms => new Promise(resolve => setTimeout(resolve, reduced.matches ? Math.min(ms, 30) : ms));
const boxCenter = element => {
  const box = element.getBoundingClientRect();
  return [box.left + box.width / 2, box.top + box.height / 2];
};

function renderToolbar(focusKey) {
  controls.innerHTML = toolbar({ masterMuted: mute, voiceMuted, musicLevel, soundPanelOpen });
  if (focusKey) controls.querySelector(`[data-hb="${focusKey}"]`)?.focus({ preventScroll: true });
}

function setSoundPanel(open, restoreFocus = true) {
  soundPanelOpen = open;
  const panel = controls.querySelector('#hb-sound-panel');
  panel.hidden = !open;
  const trigger = controls.querySelector('[data-hb="sound"]');
  trigger.setAttribute('aria-expanded', String(open));
  if (open) panel.querySelector('input').focus({ preventScroll: true });
  else if (restoreFocus) trigger.focus({ preventScroll: true });
}

function setMasterMuted(next) {
  if (mute === next) return;
  mute = next;
  if (mute) window.speechSynthesis?.cancel();
  if (sound.muted !== mute) sound.toggle();
  sortingSession?.setMuted(mute);
}

controls.addEventListener('input', event => {
  if (event.target.type !== 'range') return;
  musicLevel = event.target.valueAsNumber;
  sound.setMusicVolume(musicLevel / 100 * maxMusicVolume);
  try { storage?.setItem(musicKey, String(musicLevel)); } catch {}
});
stage.addEventListener('pointerdown', event => {
  if (soundPanelOpen && !controls.contains(event.target)) setSoundPanel(false, false);
}, { capture: true });
stage.addEventListener('keydown', event => {
  if (event.key === 'Escape' && soundPanelOpen) {
    event.preventDefault();
    setSoundPanel(false);
  }
});

const sharedArt = ['beach-fx-glint.png', 'beach-fx-star.png'].map(asset);
const workshopArt = ['harbor-wet-sheet.png','harbor-seed-tray.png','harbor-grabber.png'];
const projectArt = { boat: ['harbor-race-channel.webp'], plane: ['beach-coastal-cloud.png'],
  food: ['harbor-sprout-tray.png','ranger-seedling.webp'] };

function scenePlan(snapshot = state, project = activeProject(), intro = factoryIntro, cargo = selectedCargo, aboard = sailing) {
  if (snapshot.phase === 'sort') return { sources: sortingArtwork(missionLoad(snapshot)).map(asset) };
  const atCraft = snapshot.phase === 'craftbook' || (snapshot.phase === 'factory' &&
    routes[snapshot.route].steps[snapshot.step]?.action === 'craft');
  const [html, message] = project ? projectGameScene(project, {
    canExit: Boolean(galleryGame) || snapshot.phase === 'craftbook',
    returnLabel: snapshot.phase === 'craftbook' ? 'Back to the lesson' : snapshot.paperPractice ? 'Back to the craft book' : 'Back to the fair',
    record: snapshot.records[project],
  }) : snapshot.phase === 'case' ? caseScene(snapshot) :
    snapshot.phase === 'clean' ? cleanupScene(snapshot) :
    snapshot.phase === 'dock' ? dockScene(snapshot, cargo, aboard) :
    atCraft ? craftScene(snapshot) :
    snapshot.phase === 'factory' ? workshopScene(snapshot, intro) :
    fairScene(snapshot);
  const template = document.createElement('template');
  template.innerHTML = html;
  const sources = imageSources(template.content);
  if (project) sources.push(...(projectArt[project] ?? []).map(asset));
  if (atCraft || ['factory','build','festival'].includes(snapshot.phase)) {
    sources.push(...(snapshot.phase === 'factory' && !atCraft ? workshopArt : ['harbor-wet-sheet.png']).map(asset));
  }
  if (snapshot.phase === 'factory' && !intro && !atCraft) {
    const result = document.createElement('template');
    result.innerHTML = workshopResultArt(snapshot);
    sources.push(...imageSources(result.content));
  }
  return { template, message, project, sources: [...new Set(sources)] };
}

function warmNext() {
  if (atFair()) {
    const order = nextFairOrder(state);
    const next = { ...state, phase: 'clean', area: order?.index ?? newMission().area, picked: [] };
    void waitForImages(scenePlan(next, null, false).sources);
    return;
  }
  const craft = inCraft() && paperCrafts[state.craftKind];
  if (craft && !activeProject()) {
    void waitForImages(scenePlan(state, state.craftKind, false).sources);
    return;
  }
  let next;
  if (state.phase === 'factory' && !inCraft() && !routes[state.route].steps[state.step]) {
    void waitForImages(scenePlan({ ...state, phase: 'market' }, state.route, false).sources);
    return;
  }
  if (state.phase === 'case') next = { ...state, phase: 'clean' };
  if (state.phase === 'clean') next = { ...state, phase: 'sort' };
  if (state.phase === 'sort') next = { ...state, phase: 'dock' };
  if (state.phase === 'factory' && !inCraft()) {
    next = factoryIntro ? state : { ...state, step: state.step + 1 };
  }
  if (state.phase === 'dock') {
    next = { ...state, phase: 'factory', route: selectedCargo ?? missionArea(state).route, step: 0 };
  }
  if (!next?.route && next?.phase === 'factory') return;
  if (next) void waitForImages(scenePlan(next, null, false, null, null).sources);
  if (state.phase === 'dock' && next?.route) {
    void waitForImages(scenePlan(next, null, true, null, null).sources);
  }
}

async function render({ focus = keyboard } = {}) {
  persist();
  const plan = scenePlan();
  const reveal = () => render({ focus });
  const needsSorting = state.phase === 'sort' && !sortingSession;
  if (!imagesReady(plan.sources) || needsSorting) {
    transitioning = true;
    scene.inert = sorting.inert = true;
    sceneRetry.hidden = true;
    sceneWait.querySelector('[role=status]').hidden = false;
    const indicator = setTimeout(() => { sceneWait.hidden = false; }, 240);
    const ok = await waitForImages(plan.sources);
    if (ok && needsSorting) {
      sortingSession = runSorting('play', {}, {
        item: state.sorted,
        pieces: missionLoad(state),
        onInteract() { sound.start(); },
        onSort(item) { state.sorted = item; persist(); },
        onGuide: guide,
        onFinish() {
          sortingSession = undefined;
          state.phase = 'dock';
          render({ focus: true });
        },
      });
      sortingSession.setMuted(mute);
      await sortingSession.ready;
    }
    clearTimeout(indicator);
    if (!ok) {
      retryScene = reveal;
      sceneWait.hidden = sceneRetry.hidden = false;
      sceneWait.querySelector('[role=status]').hidden = true;
      sceneRetry.focus({ preventScroll: true });
      return false;
    }
    retryScene = undefined;
    sceneWait.hidden = true;
    scene.inert = sorting.inert = false;
    transitioning = false;
  }
  if (started) welcome.remove();
  stage.dataset.phase = state.phase;
  stage.dataset.route = state.route ?? '';
  soundPanelOpen = false;
  if (state.phase === 'sort') {
    coastEffect?.abort();
    coastEffect = undefined;
    scene.hidden = true;
    sorting.hidden = false;
    renderToolbar();
    if (focus) sorting.querySelector('[data-act="item"],[data-act="continue-harbor"]')?.focus({ preventScroll: true });
    warmNext();
    return true;
  }

  sorting.hidden = true;
  scene.hidden = controls.hidden = false;
  const { template, message, project } = plan;
  const previousBackground = scene.querySelector('.hb-background');
  const previousSea = scene.querySelector('.hb-ocean');
  const previousAir = scene.querySelector('.hb-air');
  const previousFerry = scene.querySelector('.hb-ferry:not(.hb-loaded)');
  const previousTrack = scene.querySelector('.hb-search-track');
  scene.replaceChildren(template.content);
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
  renderToolbar();
  guide(message);
  scene.querySelectorAll('[data-rig]').forEach(node => attachRig(node.parentElement));
  if (project) mountProjectGame(scene.querySelector('[data-project-game]'), key => sound.cue(key), run => {
    const improved = recordCourse(state, project, run);
    if (improved) persist();
    return improved;
  }, text => say(text, true));
  else if (inCraft()) bindCraft(scene, state, advanceFold, key => sound.cue(key));
  const workbench = scene.querySelector('.hf-surface');
  if (workbench) bindWorkshop(workbench, {
    level: state.loadout.paper,
    complete: () => work(),
    cue: key => sound.cue(key),
    wrong: () => { sound.cue('retry'); say('Try the other one.', true); },
  });
  if (focus) (scene.querySelector('.hb-litter, .hb-forward:not([hidden])') ?? scene.querySelector('button:not([disabled])'))?.focus({ preventScroll: true });
  warmNext();
  if (factoryIntro && state.phase === 'factory') endFactoryIntro();
  return true;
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
  if (transitioning || !inCraft() || !craft || state.craftStep >= craft.folds.length) return;
  state.craftStep++;
  if (state.craftStep === craft.folds.length && !state.crafts.includes(state.craftKind)) state.crafts.push(state.craftKind);
  sound.cue(state.craftStep === craft.folds.length ? 'workshop-output' : 'paper');
  render({ focus: keyboard });
}

async function work(button) {
  const step = routes[state.route].steps[state.step];
  const surface = scene.querySelector('.hf-surface');
  if (!step || !surface || busy || transitioning) return;
  busy = true;
  const place = surface.querySelector('.hf-material') ?? surface.querySelector('.hf-contact');
  if (button?.matches('.hf-can')) {
    button.classList.add('hf-pouring', 'hf-reset-position');
    button.style.setProperty('--x', '58%');
    button.style.setProperty('--y', '43%');
    positionWater(surface, button);
    surface.classList.add('hf-is-pouring');
    surface.style.setProperty('--process', 1);
  } else if (button?.matches('.hf-ingredient')) {
    if (step.source) travel(button, place, 310, .52);
    button.classList.add('hf-deposited');
  }
  const duration = addSurfaceEffect(surface, step, state.route);
  sound.cue(step.cue === 'machine-turn' ? 'factory-stir' : step.cue);
  if (step.action === 'time') say('Months go by. The apple and leaves slowly turn into compost.', true);
  await wait(duration);
  state.step++;
  busy = false;
  render();
}

function endFactoryIntro() {
  const intro = scene.querySelector('.hf-intro-focus');
  wait(1120).then(() => {
    if (!intro?.isConnected || !factoryIntro || state.phase !== 'factory') return;
    factoryIntro = false;
    render();
  });
}

async function board(origin) {
  if (!selectedCargo) {
    sound.cue('ferry-bell');
    say('Tap a bin first, then ring the bell.', true);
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
  if (!await render()) { busy = false; return; }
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
  await render();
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
  if (!await render()) return;
  const refilled = scene.querySelector('.hb-bag');
  burst(...boxCenter(refilled), done ? 16 : 4);
  if (done) sound.cue('sort');
}

async function action(button, origin) {
  if (!button) return;
  const key = button.dataset.hb;
  hasInteracted = true;
  if (key === 'retry-scene') return retryScene?.();
  if (key === 'start-game') {
    if (started || busy) return;
    busy = true;
    sound.start();
    sound.cue('connection');
    button.classList.add('hw-launching');
    burst(...boxCenter(button), 14, 'glint');
    await wait(330);
    busy = false;
    startGame();
    return;
  }
  if (key === 'listen') {
    if (mute || voiceMuted) {
      setSoundPanel(true);
      controls.querySelector(mute ? '[data-hb="master-mute"]' : '[data-hb="voice-mute"]').focus({ preventScroll: true });
    } else speak(status.textContent);
    return;
  }
  if (key === 'sound') {
    sound.start();
    setSoundPanel(!soundPanelOpen);
    return;
  }
  if (key === 'master-mute') {
    setMasterMuted(!mute);
    if (!mute) sound.start();
    renderToolbar('master-mute');
    send('sound-state', { muted: mute });
    return;
  }
  if (key === 'voice-mute') {
    voiceMuted = !voiceMuted;
    try { storage?.setItem(voiceKey, String(voiceMuted)); } catch {}
    if (voiceMuted) window.speechSynthesis?.cancel();
    renderToolbar('voice-mute');
    return;
  }
  if (busy || transitioning) return;
  sound.start();
  if (key === 'case') {
    busy = true;
    stage.classList.add('hb-case-chase');
    sound.cue('pinwheel');
    say('The wind swept the fair supplies toward the beach.');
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
    if (!await render()) return;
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
      say('Try the other one.', true);
      return;
    }
    return work(button);
  }
  if (key === 'work') return work(button);
  if (key === 'craft-book' && atFair()) {
    state.phase = 'craftbook';
    state.craftKind = null;
    state.craftStep = 0;
    render({ focus: true });
    return;
  }
  if (key === 'craft-make-sheet' && state.phase === 'craftbook' && nextPaperCraft(state.crafts)) {
    Object.assign(state, { paperPractice: true, phase: 'factory', route: 'paper', step: 0, craftKind: null, craftStep: 0, craftLesson: null });
    factoryIntro = true;
    await render({ focus: true });
    return;
  }
  if (key.startsWith('craft-') && inCraft()) {
    if (key.startsWith('craft-pick-')) {
      if (button.disabled) return;
      state.craftKind = key.slice(11);
      state.craftStep = 0;
      state.craftLesson = null;
    } else if (key === 'craft-table' || key === 'craft-screen') {
      state.craftLesson = key === 'craft-table' ? 'table' : 'screen';
    } else if (key === 'craft-choose') {
      Object.assign(state, { craftKind: null, craftStep: 0, craftLesson: null });
    } else if (key === 'craft-confirm' && state.craftLesson === 'table') {
      return advanceFold();
    } else if (key === 'craft-fold') {
      if (keyboard) advanceFold();
      return;
    } else if (key === 'craft-back') {
      state.craftStep = Math.max(0, state.craftStep - 1);
    } else if (key === 'craft-retry') {
      state.craftStep = 0;
      state.craftLesson = null;
    } else if (key === 'craft-play') {
      playCraft = true;
    } else if (key === 'craft-done' && state.phase === 'craftbook') {
      state.phase = fairPhase();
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
  if (key.startsWith('gallery-') && atFair()) {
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
      if (!state.fairProjects.includes(state.route)) state.fairProjects.push(state.route);
      state.phase = fairPhase();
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
  if (key === 'replay' && atFair()) {
    stage.classList.remove('hb-badge-home');
    state = newMission({ ...state.owned, ...state.built }, state.flags, state);
    state.phase = 'clean';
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
  if (busy || transitioning || drag || !node || event.button !== 0) return;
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
  if (event.data.type === 'mute' && mute !== Boolean(event.data.muted)) {
    setMasterMuted(Boolean(event.data.muted));
    renderToolbar();
  }
  if (event.data.type === 'menu') {
    if (busy || transitioning || !started) return;
    // The hub's menu command refreshes the current saved stop.
    sortingSession?.stop();
    sortingSession = undefined;
    selectedCargo = undefined;
    render({ focus: true });
  }
});
function startGame() {
  started = true;
  render({ focus: true });
}

async function prepareWelcome() {
  scene.hidden = sorting.hidden = true;
  const welcomeArt = imageSources(welcome);
  const toolbarArt = ['harbor-welcome-painted-listen.png', 'harbor-welcome-painted-speaker.png', 'harbor-welcome-listen.png', 'harbor-welcome-music.png'].map(asset);
  const firstPlan = state.phase === 'case' ? scenePlan({ ...state, phase: 'clean' }, null, false) :
    factoryIntro ? scenePlan(state, null, false) : null;
  const sceneArt = [...scenePlan().sources, ...(firstPlan?.sources ?? [])];
  const files = [...new Set([...welcomeArt, ...sceneArt, ...toolbarArt, ...sharedArt])];
  const progress = welcome.querySelector('progress');
  const loading = welcome.querySelector('.hw-loading');
  const play = welcome.querySelector('[data-hb="start-game"]');
  const retry = welcome.querySelector('[data-welcome-retry]');
  retry.onclick = async () => {
    retry.hidden = true;
    loading.hidden = false;
    await load();
  };
  async function load() {
    progress.value = 0;
    progress.max = files.length;
    const illustrated = waitForImages(welcomeArt).then(ready => {
      if (ready) welcome.classList.add('hw-illustrated');
    });
    const [ready] = await Promise.all([
      waitForImages(files, () => { progress.value++; }),
      document.fonts?.load('700 24px Fredoka').catch(() => {}),
      illustrated,
    ]);
    if (started) return;
    loading.hidden = true;
    retry.hidden = ready;
    if (!ready) return;
    showPlay();
    if (state.phase === 'case') warmNext();
  }
  function showPlay() {
    play.hidden = false;
    if (state.phase !== 'case') {
      play.setAttribute('aria-label', 'Continue');
    }
    guide(state.phase === 'case' ? 'Tap Play to start.' : 'Tap Continue to keep playing.');
    if (keyboard) play.focus({ preventScroll: true });
  }
  await load();
}

function switchPlaytestState(next, intro, play, gallery) {
  sortingSession?.stop();
  sortingSession = selectedCargo = sailing = drag = undefined;
  suppressClickUntil = 0;
  state = next;
  lastGuidance = '';
  factoryIntro = intro;
  playCraft = play;
  galleryGame = gallery;
  startGame();
}

renderToolbar();
prepareWelcome();
installPlaytest(stage, {
  jump({ state: testState, intro, play }) {
    if (busy || transitioning) return false;
    regularState ??= { state, intro: factoryIntro, play: playCraft, gallery: galleryGame };
    switchPlaytestState(testState, intro, play);
    return true;
  },
  resume() {
    if (busy || transitioning || !regularState) return false;
    const regular = regularState;
    regularState = undefined;
    switchPlaytestState(regular.state, regular.intro, regular.play, regular.gallery);
    return true;
  },
});
send('ready');
