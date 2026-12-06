import { paperCrafts, paperFigure } from './paper-folds.js';
import { at, harborBackdrop, mark, picture } from './harbor-view.js';

const nurseryArt = 'harbor-seed-tray.png';
const planterArt = 'harbor-planter.png';
const games = {
  boat: { title: 'Cove Cup', rule: 'Tap Paddle to race. Steer into the glowing current for a boost.', done: 'Race complete!', art: 'harbor-shore.webp' },
  plane: { title: 'Cliffside Glide', rule: 'Drag the plane up and down to fly through the hoops.', done: 'Flight complete!', art: 'harbor-shore.webp' },
  cup: { title: 'Catch the Seeds', rule: 'Slide your cup under the falling seeds. Catch three.', done: 'Seed catch complete!', art: 'harbor-overhead-planting.webp' },
  tulip: { title: 'Flower Cards', rule: 'Pick the paper flower that matches each card.', done: 'Three flower cards ready!', art: 'harbor-overhead-planting.webp' },
  dog: { title: 'Puppy Puppet', rule: 'Tap the pencil marks to draw a face on your puppet.', done: 'Your puppy is ready for a show!', art: 'harbor-overhead-planting.webp' },
  bookmark: { title: 'Mark the Page', rule: 'Put your paper bookmark on the corner with a leaf.', done: 'Three pages marked!', art: 'harbor-overhead-planting.webp' },
  food: { title: 'Seed Nursery', rule: 'Plant a seed in each cell, then tap again to water it.', done: 'A few days later, the seedlings sprout!', art: 'harbor-overhead-planting.webp' },
  reuse: { title: 'Find the Light', rule: 'Move the reused planter onto the sunny pad.', done: 'Your planter has a sunny home!', art: 'harbor-garden.webp' },
};

const flight = [39, 24, 47, 31, 42];
const lanes = [25, 70, 41, 76, 53];
const choiceColors = [340, 44, 268];

function gameButton(key, text, extra = '') {
  return `<button type="button" data-cg="${key}" ${extra}>${text}</button>`;
}

function craftPiece(kind) {
  if (paperCrafts[kind]) return paperFigure(paperCrafts[kind]);
  return picture(kind === 'food' ? nurseryArt : planterArt);
}

function motionBoard(kind) {
  return `<div class="cg-field cg-${kind}">
    <div class="cg-target" aria-hidden="true"></div>
    <div class="cg-player">${craftPiece(kind)}</div>
    ${kind === 'boat' ? `<div class="cg-rival">${craftPiece('boat')}</div><div class="cg-finish-line"></div>` : ''}
  </div>
  <div class="cg-controller" hidden>
    ${gameButton('minus', kind === 'cup' ? '‹' : '↑', kind === 'cup' ? 'aria-label="Steer left"' : 'aria-label="Steer up"')}
    ${kind === 'boat' ? gameButton('boost','Paddle') : ''}
    ${gameButton('plus', kind === 'cup' ? '›' : '↓', kind === 'cup' ? 'aria-label="Steer right"' : 'aria-label="Steer down"')}
  </div>
  ${gameButton('start', kind === 'boat' ? 'Start race' : kind === 'plane' ? 'Launch plane' : 'Start catching')}`;
}

function activityBoard(kind) {
  if (kind === 'food') return `<div class="cg-nursery">${picture(nurseryArt)}<div>
    ${Array.from({length:6}, (_, index) => gameButton(`water-${index}`, '', `aria-label="Plant seed in cell ${index+1}"`)).join('')}
    </div></div>`;
  if (kind === 'dog') return `<div class="cg-dog-face">${paperFigure(paperCrafts.dog)}
    <div>${['Left eye','Right eye','Nose'].map((label,i) => gameButton(`draw-${i}`, '', `aria-label="${label}"`)).join('')}</div></div>`;
  if (kind === 'tulip') return `<div class="cg-flower-card" aria-hidden="true">${craftPiece(kind)}</div><div class="cg-color-row">
    ${choiceColors.map((hue,index) => gameButton(`color-${index}`, paperFigure({...paperCrafts.tulip,hue}), `aria-label="${['Pink','Yellow','Purple'][index]} flower" style="--petal:hsl(${hue} 67% 55%)"`)).join('')}</div>`;
  if (kind === 'bookmark') return `<div class="cg-open-book"><div class="cg-book-spine"></div>
    ${[0,1,2,3].map((i) => gameButton(`page-${i}`, `<span aria-hidden="true">❧</span>${craftPiece(kind)}`, `aria-label="${['Top left','Top right','Bottom left','Bottom right'][i]} page corner"`)).join('')}
    </div>`;
  return `<div class="cg-plant-pads">${['Shade','Sunlight','Shade'].map((label,i) =>
    gameButton(`plant-${i}`, `<b>${label}</b>${i === 1 ? '<span aria-hidden="true">☀</span>' : ''}`)).join('')}
    <div class="cg-carry-planter">${picture(planterArt)}</div></div>`;
}

export function projectGameScene(kind, canExit = false) {
  const game = games[kind];
  return [`${harborBackdrop(game.art)}<div class="cg-game" data-project-game="${kind}">
    <div class="cg-title"><b>${game.title}</b><output></output></div>
    ${['boat','plane','cup'].includes(kind) ? motionBoard(kind) : activityBoard(kind)}
    <div class="hf-caption cg-message" role="status">${game.rule}</div>
    <button type="button" class="hb-place hb-key hb-forward cg-next" style="${at(91,84,7)}" data-hb="project-continue"
      aria-label="Continue after playing" ${canExit ? '' : 'hidden'}>${mark('arrow')}</button>
    <button type="button" class="cg-retry" data-hb="project-replay" hidden>Play again</button>
  </div>`, game.rule];
}

export function mountProjectGame(node, cue) {
  const kind = node.dataset.projectGame;
  const result = node.querySelector('output');
  const message = node.querySelector('.cg-message');
  let finished = false;
  function finish(detail = games[kind].done) {
    if (finished || !node.isConnected) return;
    finished = true;
    message.textContent = detail;
    node.querySelector('.cg-next').hidden = false;
    node.querySelector('.cg-retry').hidden = false;
    cue('workshop-output');
  }

  if (['boat','plane','cup'].includes(kind)) {
    runMotion(node, kind, result, cue, finish);
    return;
  }

  let round = 0;
  const choices = [...node.querySelectorAll('[data-cg]')];
  const order = kind === 'bookmark' ? [1,2,0] : [0,2,1];
  if (kind === 'dog') node.classList.add('cg-undrawn');
  if (kind === 'tulip') showCard();
  if (kind === 'bookmark') showPage();

  function showCard() {
    node.querySelector('.cg-flower-card').innerHTML = paperFigure({...paperCrafts.tulip,hue:choiceColors[order[round]]});
  }
  function showPage() {
    choices.forEach((button,index) => {
      button.classList.toggle('cg-page-leaf', index === order[round]);
      button.setAttribute('aria-current', index === order[round] ? 'true' : 'false');
    });
  }
  function choose(button,index) {
    if (finished || button.classList.contains('cg-done')) return;
    if ((kind === 'tulip' || kind === 'bookmark') && index !== order[round] || kind === 'reuse' && index !== 1) {
      button.classList.remove('cg-wrong');
      void button.offsetWidth;
      button.classList.add('cg-wrong');
      cue('retry');
      return;
    }
    if (kind === 'food' && !button.classList.contains('cg-seeded')) {
      button.classList.add('cg-seeded');
      button.setAttribute('aria-label', `Water cell ${index+1}`);
      cue('paper');
      return;
    }
    if (['food','dog','reuse'].includes(kind)) button.classList.add('cg-done');
    if (kind === 'bookmark') button.classList.add('cg-bookmarked');
    if (kind === 'reuse') node.classList.add('cg-planted');
    cue(kind === 'food' ? 'pour' : 'paper');
    round++;
    const total = kind === 'food' ? 6 : kind === 'reuse' ? 1 : 3;
    result.textContent = `${round} / ${total}`;
    if (round === total) {
      if (kind === 'food') {
        const nursery = node.querySelector('.cg-nursery');
        nursery.classList.add('cg-sprouted');
        nursery.querySelector('img').src = new URL('../assets/harbor-sprout-tray.png', import.meta.url).href;
      }
      return finish();
    }
    if (kind === 'tulip') showCard();
    if (kind === 'bookmark') showPage();
  }
  choices.forEach((button,index) => button.addEventListener('click', () => choose(button,index)));
}

function runMotion(node, kind, result, cue, finish) {
  const start = node.querySelector('[data-cg=start]');
  const controller = node.querySelector('.cg-controller');
  const field = node.querySelector('.cg-field');
  const player = node.querySelector('.cg-player');
  const rival = node.querySelector('.cg-rival');
  const target = node.querySelector('.cg-target');
  const isBoat = kind === 'boat';
  const isPlane = kind === 'plane';
  const minimum = isBoat ? 28 : 18;
  const maximum = isBoat ? 76 : 84;
  let axis = isBoat ? 54 : 50;
  let running = false;
  let last = 0, elapsed = 0, stage = 0, hits = 0, score = 0, opponent = 0, thrust = 0;

  function move(percentage) {
    axis = Math.max(minimum, Math.min(percentage, maximum));
  }
  function paddle() {
    if (!running) return;
    thrust = Math.min(10, thrust + 4.2);
    cue('splash');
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
  controller.querySelector('[data-cg=boost]')?.addEventListener('click', paddle);
  let pointer;
  function aim(event) {
    const bounds = field.getBoundingClientRect();
    move(isBoat || isPlane ? (event.clientY-bounds.top)/bounds.height*100 : (event.clientX-bounds.left)/bounds.width*100);
  }
  field.addEventListener('pointerdown', event => {
    if (!running || event.button !== 0 || pointer !== undefined) return;
    pointer = event.pointerId;
    field.setPointerCapture(pointer);
    aim(event);
    if (isBoat) paddle();
  });
  field.addEventListener('pointermove', event => { if (event.pointerId === pointer) aim(event); });
  field.addEventListener('lostpointercapture', event => { if (event.pointerId === pointer) pointer = undefined; });
  node.addEventListener('keydown', event => {
    if (!running) return;
    if (['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(event.key)) {
      event.preventDefault();
      move(axis + (['ArrowLeft','ArrowUp'].includes(event.key) ? -6 : 6));
    }
  });

  function end(text) {
    running = false;
    controller.hidden = true;
    field.classList.add('cg-ended');
    finish(text);
  }

  function frame(now) {
    if (!node.isConnected || !running) return;
    const dt = last ? Math.min(.05,(now-last)/1000) : 0;
    last = now;
    elapsed += dt;
    if (isBoat) {
      const current = 48 + Math.sin(elapsed * .78) * 17;
      const inCurrent = Math.abs(axis-current) <= 12;
      score += dt * (5.8 + thrust + (inCurrent ? 1.9 : 0));
      opponent += dt * (8.1 + Math.sin(elapsed * .82) * .68);
      thrust = Math.max(0, thrust - dt * 7.2);
      target.style.top = `${current}%`;
      player.style.left = `${10 + Math.min(100,score)*.78}%`;
      player.style.top = `${axis}%`;
      rival.style.left = `${10 + Math.min(100,opponent)*.78}%`;
      result.textContent = `${Math.floor(Math.min(100,score))}%`;
      if (score >= 100) return end(opponent < 100 ? 'You won the Cove Cup!' : 'You reached the finish!');
    } else {
      const cycle = isPlane ? 2.75 : 2.25;
      const phase = (elapsed % cycle) / cycle;
      const markers = isPlane ? flight : lanes;
      const passed = phase >= .81;
      const marker = markers[stage % markers.length];
      target.style.left = `${isPlane ? 102 - phase*96 : marker}%`;
      target.style.top = `${isPlane ? marker : 6 + phase*83}%`;
      player.style.left = `${isPlane ? 24 : axis}%`;
      player.style.top = `${isPlane ? axis : 75}%`;
      if (passed && Math.floor(elapsed/cycle) === stage) {
        if (Math.abs(axis-marker) < (isPlane ? 12 : 13)) {
          hits++;
          cue(isPlane ? 'pinwheel' : 'paper');
          target.animate([{scale:'1.2'},{scale:'0'}], {duration:180});
        }
        stage++;
        result.textContent = isPlane ? `${hits} / ${flight.length} hoops` : `${hits} / 3 seeds`;
        if (isPlane && stage >= flight.length) return end(`Flight complete · ${hits} of ${flight.length} hoops!`);
        if (!isPlane && (hits >= 3 || stage >= 9)) return end(`You caught ${hits} of 3 seeds!`);
      }
    }
    requestAnimationFrame(frame);
  }
}
