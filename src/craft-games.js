import { overheadCan, positionWater, waterNozzle } from './workshop-water.js';
import { paperCrafts, paperFigure } from './paper-folds.js';
import { courseBoard, mountCourse } from './harbor-course-view.js';
import { at, harborBackdrop, picture, uiIcon } from './harbor-view.js';

const portrait = matchMedia('(orientation: portrait)');

const nurseryArt = 'harbor-seed-tray.png';
const seedArt = 'harbor-planting-seed.png';
const planterArt = 'harbor-planter.png';
const games = {
  boat: { title: 'Cove Cup', rule: 'Drag left or right. Ride the bright currents and steer around rocks.', done: 'Race complete!', art: 'harbor-shore.webp' },
  plane: { title: 'Cliffside Glide', rule: 'Drag up or down. Fly through hoops and line up with the landing flags.', done: 'Flight complete!', art: 'harbor-shore.webp' },
  cup: { title: 'Seed Catch', rule: 'Slide your cup under the falling seeds. Catch three.', done: 'Seed catch complete!', art: 'harbor-overhead-planting.webp' },
  tulip: { title: 'Flower Cards', rule: 'Pick the paper flower that matches each card.', done: 'Three flower cards ready!', art: 'harbor-overhead-planting.webp' },
  dog: { title: 'Puppy Puppet', rule: 'Tap the pencil marks to draw a face on your puppet.', done: 'Your puppy is ready for a show!', art: 'harbor-overhead-planting.webp' },
  bookmark: { title: 'Mark the Page', rule: 'Put your paper bookmark on the corner with a leaf.', done: 'Three pages marked!', art: 'harbor-overhead-planting.webp' },
  food: { title: 'Seed Nursery', rule: 'Tap the soil to plant. Drag the can over the seeds to water them.', done: 'A few days later, the seedlings sprout!', art: 'harbor-overhead-planting.webp' },
  reuse: { title: 'Sun Hunt', rule: 'The shade moves. Help the reused planter find the sun.', done: 'Your planter has a sunny home!', art: 'harbor-garden.webp' },
};

const lanes = [25, 70, 41, 76, 53];
const choiceColors = [340, 44, 268];

function gameButton(key, text, extra = '') {
  return `<button type="button" data-cg="${key}" ${extra}>${text}</button>`;
}

function craftPiece(kind) {
  if (paperCrafts[kind]) return paperFigure(paperCrafts[kind]);
  return picture(kind === 'food' ? nurseryArt : planterArt);
}

function cupBoard() {
  return `<div class="cg-field cg-cup">
    <div class="cg-target" aria-hidden="true"></div>
    <div class="cg-player">${craftPiece('cup')}</div>
  </div>
  <div class="cg-controller" hidden>
    ${gameButton('minus',uiIcon('back'),'aria-label="Move cup left"')}
    ${gameButton('plus',uiIcon('arrow'),'aria-label="Move cup right"')}
  </div>
  ${gameButton('start',uiIcon('play'),'class="hb-action-art" aria-label="Play"')}`;
}

function activityBoard(kind) {
  if (kind === 'food') return `<div class="cg-nursery">${picture(nurseryArt)}<div>
    ${Array.from({length:6}, (_, index) => gameButton(`water-${index}`, picture(seedArt, 'cg-planted-seed'), `aria-label="Plant seed in cell ${index+1}"`)).join('')}
    </div></div>
    <button type="button" class="cg-seed-tool" aria-label="Pick up a seed" data-seed-tool>
      <span class="cg-seed-pile">${Array.from({length:5}, () => picture(seedArt)).join('')}</span>
    </button>
    <div class="cg-plant-demo" aria-hidden="true">${picture(seedArt)}${picture('harbor-ui-hand.png')}</div>
    <div class="cg-watering-tool" role="button" tabindex="0" aria-label="Drag the watering can over the planted cells" hidden>${picture(overheadCan)}${waterNozzle}</div><i class="cg-water-flow" aria-hidden="true"></i>`;
  if (kind === 'dog') return `<div class="cg-dog-face">${paperFigure(paperCrafts.dog)}
    <div>${['Left eye','Right eye','Nose'].map((label,i) => gameButton(`draw-${i}`, '', `aria-label="${label}"`)).join('')}</div></div>`;
  if (kind === 'tulip') return `<div class="cg-flower-card" aria-hidden="true">${craftPiece(kind)}</div><div class="cg-color-row">
    ${choiceColors.map((hue,index) => gameButton(`color-${index}`, paperFigure({...paperCrafts.tulip,hue}), `aria-label="${['Pink','Yellow','Purple'][index]} flower" style="--petal:hsl(${hue} 67% 55%)"`)).join('')}</div>`;
  if (kind === 'bookmark') return `<div class="cg-open-book"><div class="cg-book-spine"></div>
    ${[0,1,2,3].map((i) => gameButton(`page-${i}`, `<span aria-hidden="true">❧</span>${craftPiece(kind)}`, `aria-label="${['Top left','Top right','Bottom left','Bottom right'][i]} page corner"`)).join('')}
    </div>`;
  return `<div class="cg-plant-pads">${['Shade','Sunlight','Shade'].map((label,i) =>
    gameButton(`plant-${i}`, `<span aria-hidden="true">${i === 1 ? '☀' : '◒'}</span>`, `aria-label="${label}"`)).join('')}
    <div class="cg-carry-planter">${picture(planterArt)}</div></div>`;
}

export function projectGameScene(kind, { returnLabel = 'Back to the fair', canExit = false, record } = {}) {
  const game = games[kind];
  return [`${harborBackdrop(game.art)}<div class="cg-game" data-project-game="${kind}">
    <div class="cg-title"><b>${game.title}</b><output></output></div>
    ${kind === 'boat' || kind === 'plane' ? courseBoard(kind, record) : kind === 'cup' ? cupBoard() : activityBoard(kind)}
    <div class="sort-sr-only cg-message" role="status">${game.rule}</div>
    <div class="cg-round-actions" role="group" aria-label="Round actions">
    <button type="button" class="cg-retry" data-hb="project-replay" aria-label="Play again" hidden>${uiIcon('crank')}</button>
    <button type="button" class="hb-key hb-forward cg-next" data-hb="project-continue"
      aria-label="${returnLabel}" ${canExit ? '' : 'hidden'}>${uiIcon('arrow')}</button>
    </div>
  </div>`, game.rule];
}

export function mountProjectGame(node, cue, recordRun, announce = () => {}) {
  const kind = node.dataset.projectGame;
  const result = node.querySelector('output');
  const message = node.querySelector('.cg-message');
  let finished = false;
  function finish(detail = games[kind].done, run) {
    if (finished || !node.isConnected) return;
    finished = true;
    const personalBest = run && recordRun(run);
    message.textContent = personalBest ? `${detail} New best!` : detail;
    announce(message.textContent);
    node.classList.add('cg-complete');
    node.querySelector('.cg-next').hidden = false;
    node.querySelector('.cg-retry').hidden = false;
    cue('workshop-output');
  }

  if (kind === 'boat' || kind === 'plane') return mountCourse(node,cue,finish);
  if (kind === 'cup') return runCup(node,result,cue,finish);

  let round = 0;
  let shiftingLight = false;
  const sunnySpots = [1,0,2];
  const choices = [...node.querySelectorAll('[data-cg]')];
  const order = kind === 'bookmark' ? [1,2,0] : [0,2,1];
  if (kind === 'dog') node.classList.add('cg-undrawn');
  if (kind === 'tulip') showCard();
  if (kind === 'bookmark') showPage();
  if (kind === 'reuse') showSun();

  function showSun() {
    choices.forEach((button,i) => {
      const sunny = i === sunnySpots[round];
      button.classList.toggle('cg-sunny', sunny);
      button.innerHTML = `<span aria-hidden="true">${sunny ? '☀' : '◒'}</span>`;
      button.setAttribute('aria-label', sunny ? 'Place in sunlight' : 'Place in shade');
    });
  }

  function showCard() {
    node.querySelector('.cg-flower-card').innerHTML = paperFigure({...paperCrafts.tulip,hue:choiceColors[order[round]]});
  }
  function showPage() {
    choices.forEach((button,index) => {
      button.classList.toggle('cg-page-leaf', index === order[round]);
      button.setAttribute('aria-current', index === order[round] ? 'true' : 'false');
    });
  }
  function choose(button,index,watering = false) {
    if (finished || shiftingLight || button.classList.contains('cg-done')) return;
    if ((kind === 'tulip' || kind === 'bookmark') && index !== order[round] || kind === 'reuse' && index !== sunnySpots[round]) {
      button.classList.remove('cg-wrong');
      void button.offsetWidth;
      button.classList.add('cg-wrong');
      cue('retry');
      if (kind === 'reuse') message.textContent = 'That spot is in shade. Find the sun.';
      return;
    }
    if (kind === 'food' && !button.classList.contains('cg-seeded')) {
      button.classList.add('cg-seeded');
      button.setAttribute('aria-label', `Water cell ${index+1}`);
      cue('paper');
      const planted = choices.filter(cell => cell.classList.contains('cg-seeded')).length;
      result.textContent = `Seeds ${planted} / 6`;
      node.querySelector('.cg-plant-demo')?.remove();
      choices.forEach(cell => cell.classList.remove('cg-plant-next'));
      choices.find(cell => !cell.classList.contains('cg-seeded'))?.classList.add('cg-plant-next');
      if (planted === 6) {
        node.classList.remove('cg-seeding');
        node.classList.add('cg-water-stage');
        node.querySelector('.cg-seed-tool').hidden = true;
        node.querySelector('.cg-watering-tool').hidden = false;
        result.textContent = 'Water 0 / 6';
        message.textContent = 'Hold the spout over each planted cell.';
        announce(message.textContent);
      }
      return;
    }
    if (kind === 'food' && !watering) return;
    if (kind === 'food' || kind === 'dog') button.classList.add('cg-done');
    if (kind === 'bookmark') button.classList.add('cg-bookmarked');
    if (kind === 'reuse') {
      const planter = node.querySelector('.cg-carry-planter');
      planter.style.setProperty('--planter-spot', `${8+index*33}%`);
      node.classList.add('cg-planted');
    }
    cue(kind === 'food' ? 'pour' : 'paper');
    round++;
    const total = kind === 'food' ? 6 : 3;
    result.textContent = `${kind === 'food' ? 'Water ' : ''}${round} / ${total}`;
    if (round === total) {
      if (kind === 'food') {
        const nursery = node.querySelector('.cg-nursery');
        nursery.classList.add('cg-growing');
        node.querySelector('.cg-watering-tool').hidden = true;
        node.classList.remove('cg-pouring');
        nursery.insertAdjacentHTML('beforeend', `<span class="cg-grow-clock" aria-hidden="true">${uiIcon('time')}</span>`);
        setTimeout(() => {
          if (!node.isConnected) return;
          nursery.querySelector('img').src = new URL('../assets/harbor-sprout-tray.png', import.meta.url).href;
          nursery.classList.remove('cg-growing');
          nursery.classList.add('cg-sprouted');
          nursery.querySelector('.cg-grow-clock').remove();
          result.textContent = '6 / 6';
          finish();
        }, 1500);
        return;
      }
      return finish();
    }
    if (kind === 'tulip') showCard();
    if (kind === 'bookmark') showPage();
    if (kind === 'reuse') {
      shiftingLight = true;
      message.textContent = round === 1 ? 'The sunlight moved. Find it again.' : 'Find one last sunny spot.';
      announce(message.textContent);
      setTimeout(() => {
        if (!node.isConnected) return;
        showSun();
        shiftingLight = false;
      }, 460);
    }
  }
  choices.forEach((button,index) => button.addEventListener('click', () => choose(button,index)));
  if (kind === 'food') {
    node.classList.add('cg-seeding');
    choices[0].classList.add('cg-plant-next');
    result.textContent = 'Seeds 0 / 6';
    const seed = node.querySelector('.cg-seed-tool');
    seed.addEventListener('click', () => {
      choices.find(cell => !cell.classList.contains('cg-seeded'))?.focus();
    });
    carryTool(seed, null, (x,y) => {
      const index = choices.indexOf(document.elementFromPoint(x,y)?.closest('[data-cg]'));
      if (index >= 0) choose(choices[index],index);
    });
    const can = node.querySelector('.cg-watering-tool');
    const wetness = Array(6).fill(0);
    const waterCell = (index, dt) => {
      if (index < 0 || !choices[index].classList.contains('cg-seeded') || choices[index].classList.contains('cg-done')) return;
      wetness[index] += dt;
      choices[index].style.setProperty('--wet', Math.min(1,wetness[index]/750));
      if (wetness[index] >= 750) choose(choices[index],index,true);
    };
    let last;
    function flow(now) {
      if (!node.isConnected || can.hidden || !can.classList.contains('cg-tool-held')) return;
      const {clientX,clientY} = positionWater(node,can);
      const index = choices.indexOf(document.elementFromPoint(clientX,clientY)?.closest('[data-cg]'));
      node.classList.toggle('cg-pouring', index >= 0);
      waterCell(index, Math.min(50,now-(last ?? now)));
      last=now;
      requestAnimationFrame(flow);
    }
    can.addEventListener('pointerdown', () => { last=undefined; requestAnimationFrame(flow); });
    // Keyboard alternative: focus the can, then use Enter/Space on planted cells.
    can.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      choices.find(cell => !cell.classList.contains('cg-done'))?.focus();
    });
    choices.forEach((cell,index) => cell.addEventListener('keydown', event => {
      if (!node.classList.contains('cg-water-stage') || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      waterCell(index,750);
    }));
    carryTool(can, null, null, () => node.classList.remove('cg-pouring'));
  }
  if (kind === 'reuse') carryTool(node.querySelector('.cg-carry-planter'), null, (x,y) => {
    const index = choices.indexOf(document.elementFromPoint(x,y)?.closest('[data-cg]'));
    if (index >= 0) choose(choices[index],index);
  });
}

function carryTool(tool, sweep, drop, settle) {
  let pointer;
  let origin;
  tool.addEventListener('pointerdown', event => {
    if (pointer !== undefined || event.button !== 0) return;
    pointer = event.pointerId;
    origin = [event.clientX,event.clientY];
    tool.setPointerCapture(pointer);
    tool.classList.add('cg-tool-held');
  });
  tool.addEventListener('pointermove', event => {
    if (pointer !== event.pointerId) return;
    tool.style.translate = `${event.clientX-origin[0]}px ${event.clientY-origin[1]}px`;
    sweep?.(event.clientX,event.clientY);
  });
  function end(event) {
    if (pointer !== event.pointerId) return;
    pointer = undefined;
    tool.style.removeProperty('translate');
    tool.classList.remove('cg-tool-held');
    settle?.();
    if (event.type === 'pointerup') drop?.(event.clientX,event.clientY);
  }
  tool.addEventListener('pointerup', end);
  tool.addEventListener('pointercancel', end);
  tool.addEventListener('lostpointercapture', end);
}

function runCup(node, result, cue, finish) {
  const start = node.querySelector('[data-cg=start]');
  const controller = node.querySelector('.cg-controller');
  const field = node.querySelector('.cg-field');
  const player = node.querySelector('.cg-player');
  const target = node.querySelector('.cg-target');
  let axis = 50;
  let running = false;
  let last = 0, elapsed = 0, stage = 0, hits = 0;

  function move(percentage) {
    axis = Math.max(18, Math.min(percentage, 84));
  }
  start.addEventListener('click', () => {
    running = true;
    start.hidden = true;
    controller.hidden = false;
    controller.querySelector('button').focus({preventScroll:true});
    requestAnimationFrame(frame);
  });
  controller.querySelector('[data-cg=minus]').addEventListener('click', () => move(axis-10));
  controller.querySelector('[data-cg=plus]').addEventListener('click', () => move(axis+10));
  let pointer;
  function aim(event) {
    const bounds = field.getBoundingClientRect();
    move((event.clientX-bounds.left)/bounds.width*100);
  }
  field.addEventListener('pointerdown', event => {
    if (!running || event.button !== 0 || pointer !== undefined) return;
    pointer = event.pointerId;
    field.setPointerCapture(pointer);
    aim(event);
  });
  field.addEventListener('pointermove', event => { if (event.pointerId === pointer) aim(event); });
  field.addEventListener('lostpointercapture', event => { if (event.pointerId === pointer) pointer = undefined; });
  node.addEventListener('keydown', event => {
    if (!running || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(axis + (event.key === 'ArrowLeft' ? -6 : 6));
  });

  function frame(now) {
    if (!node.isConnected || !running) return;
    if (portrait.matches) {
      last = undefined;
      requestAnimationFrame(frame);
      return;
    }
    const dt = last ? Math.min(.05,(now-last)/1000) : 0;
    last = now;
    elapsed += dt;
    const cycle = 2.25;
    const phase = (elapsed % cycle) / cycle;
    const marker = lanes[stage % lanes.length];
    target.style.left = `${marker}%`;
    target.style.top = `${6 + phase*83}%`;
    player.style.left = `${axis}%`;
    player.style.top = '75%';
    if (phase >= .81 && Math.floor(elapsed/cycle) === stage) {
      if (Math.abs(axis-marker) < 13) {
        hits++;
        cue('paper');
        target.animate([{scale:'1.2'},{scale:'0'}], {duration:180});
      }
      stage++;
      result.textContent = `${hits} / 3`;
      if (hits >= 3 || stage >= 9) {
        running = false;
        controller.hidden = true;
        field.classList.add('cg-ended');
        return finish(`You caught ${hits} of 3 seeds!`);
      }
    }
    requestAnimationFrame(frame);
  }
}
