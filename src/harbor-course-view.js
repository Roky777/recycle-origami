import { courses, newRun, stepCourse } from './harbor-course.js';
import { asset, picture, uiIcon } from './harbor-view.js';

const portrait = matchMedia('(orientation: portrait)');

const control = (key, label, symbol) =>
  `<button type="button" data-cg="${key}" aria-label="${label}">${uiIcon(symbol)}</button>`;

export function courseBoard(kind, record) {
  const boat = kind === 'boat';
  const boatArt = picture('harbor-course-boat-top.png');
  const objects = courses[kind].gates.map(([, , type]) =>
    `<div class="hc-obstacle hc-obstacle-${type}">${type === 'rock' ? picture('rock.png') :
      type === 'current' ? '<i></i><i></i><i></i>' : type === 'thermal' ? '<i></i><i></i><i></i>' :
      type === 'landing' ? '<i></i><i></i>' : ''}</div>`).join('');
  const frontRims = courses[kind].gates.map(([, , type], index) => type === 'hoop'
    ? `<div class="hc-obstacle hc-obstacle-hoop hc-hoop-front" data-hoop-front="${index}" aria-hidden="true"></div>` : '').join('');
  const startVerb = boat ? 'Race' : 'Fly';
  const band = boat ? `<div class="hc-channel"><i></i><i></i></div>` : '<div class="hc-drift-cloud"></div>';
  return `<div class="hc-course-field hc-course-${kind}">
    ${band}${objects}${frontRims}
    <div class="hc-course-finish"></div>
    ${boat ? `<div class="hc-craft-rival">${boatArt}</div>` : ''}
    <div class="hc-craft-driver">${boat ? boatArt : picture('harbor-welcome-plane.png')}</div>
    <div class="hc-course-callout" aria-hidden="true"></div>
  </div>
  <div class="hc-course-progress" aria-hidden="true"><i></i></div>
  ${record ? `<div class="hc-course-record">★ ${boat ? (record.score === 2 ? '1st' : '2nd') : record.score + '/8'} · ${record.time.toFixed(1)}s</div>` : ''}
  <div class="cg-controller" hidden>
    ${control('minus', boat ? 'Steer left' : 'Climb', boat ? 'back' : 'up')}
    ${control('plus', boat ? 'Steer right' : 'Descend', boat ? 'arrow' : 'down')}
  </div>
  <button type="button" data-cg="start" class="hb-action-art" aria-label="${startVerb}">${uiIcon('play')}</button>`;
}

export function mountCourse(node, cue, finish) {
  const kind = node.dataset.projectGame;
  const course = courses[kind];
  const boat = kind === 'boat';
  const terrain = node.querySelector('.hc-course-field');
  const player = node.querySelector('.hc-craft-driver');
  const rival = node.querySelector('.hc-craft-rival');
  const objects = [...node.querySelectorAll('.hc-obstacle:not(.hc-hoop-front)')];
  const rims = new Map([...node.querySelectorAll('[data-hoop-front]')].map(rim => [Number(rim.dataset.hoopFront), rim]));
  const goal = node.querySelector('.hc-course-finish');
  const bar = node.querySelector('.hc-course-progress i');
  const callout = node.querySelector('.hc-course-callout');
  const launch = node.querySelector('[data-cg=start]');
  const controller = node.querySelector('.cg-controller');
  const scoreboard = node.querySelector('output');
  const run = newRun(kind);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let target = course.start;
  let pointer;
  let previous;
  let running = false;
  let feedbackUntil = 0;
  let displayed = '';

  function position(element, axis, ahead) {
    if (boat) element.style.transform = `translate(${axis}cqw,${74 - ahead * .139}cqh)`;
    else element.style.transform = `translate(${25 + ahead * .164}cqw,${axis}cqh)`;
  }
  function display() {
    if (!reduced) terrain.style.setProperty('--course-scroll', `${(run.at * .61) % 100}cqh`);
    player.style.setProperty('--bank', `${reduced ? 0 : run.drift * (boat ? .85 : .65)}deg`);
    player.classList.toggle('hc-thrust', Boolean(run.burst));
    player.classList.toggle('hc-scrape', Boolean(run.slow));
    position(player,run.axis,0);
    if (boat) position(rival, 63 + Math.sin(run.rival*.014)*12, run.rival - run.at);
    objects.forEach((element,i) => {
      const [at, axis] = course.gates[i];
      const ahead = at-run.at;
      const visible = ahead < 620 && ahead > -210;
      element.hidden = !visible;
      if (visible) position(element,axis,ahead);
      const rim = rims.get(i);
      if (rim) {
        rim.hidden = !visible;
        if (visible) position(rim,axis,ahead);
      }
    });
    const remaining = course.length-run.at;
    goal.hidden = remaining > 540;
    position(goal, boat ? 50 : 65, remaining);
    bar.style.width = `${run.at/course.length*100}%`;
    const text = boat ? `${run.at>=run.rival ? '1st' : '2nd'} · ${Math.floor(run.at/course.length*100)}%` : `${run.hits} / 8`;
    if (text !== displayed) scoreboard.textContent = displayed = text;
    if (run.time > feedbackUntil) callout.classList.remove('hc-callout-shown');
  }
  function feedback(event) {
    const labels = { boost:'↑↑', bump:'!', lift:'↑', hoop:'✓', landing:'★', miss:'↗' };
    if (event !== 'miss') cue(event === 'bump' ? 'retry' : event === 'boost' ? 'splash' : 'pinwheel');
    callout.textContent = labels[event];
    callout.classList.add('hc-callout-shown');
    feedbackUntil = run.time+.95;
  }
  function frame(now) {
    if (!node.isConnected || !running) return;
    if (portrait.matches) {
      previous = undefined;
      requestAnimationFrame(frame);
      return;
    }
    const dt = previous ? Math.min(.045,(now-previous)/1000) : 0;
    previous = now;
    const gate = run.gate;
    const events = stepCourse(run,dt,target);
    if (!boat && run.gate > gate && events.includes('hoop')) {
      for (let index = gate; index < run.gate; index++) {
        if (!rims.has(index)) continue;
        objects[index].classList.add('hc-ring-passed');
        rims.get(index).classList.add('hc-ring-passed');
      }
    }
    events.forEach(feedback);
    display();
    if (run.finished) {
      running = false;
      controller.hidden = true;
      const win = run.at >= run.rival;
      const score = boat ? (win ? 2 : 1) : run.hits;
      finish(boat ? (win ? 'First place! The current gave you speed.' : 'Second place! Try more currents on your next run.') :
        `Flight complete · ${run.hits} of 8 markers. Every pass helps you learn the wind.`,
      { score, time:run.time });
      return;
    }
    requestAnimationFrame(frame);
  }
  launch.addEventListener('click', () => {
    launch.hidden = true;
    controller.hidden = false;
    controller.firstElementChild.focus({preventScroll:true});
    cue(boat ? 'splash' : 'paper');
    running = true;
    requestAnimationFrame(frame);
  });
  function steer(event) {
    const rect = terrain.getBoundingClientRect();
    target = boat ? (event.clientX-rect.left)/rect.width*100 : (event.clientY-rect.top)/rect.height*100;
  }
  terrain.addEventListener('pointerdown', event => {
    if (!running || event.button !== 0 || pointer !== undefined) return;
    pointer = event.pointerId;
    terrain.setPointerCapture(pointer);
    steer(event);
  });
  terrain.addEventListener('pointermove', event => { if (event.pointerId === pointer) steer(event); });
  terrain.addEventListener('lostpointercapture', event => { if (event.pointerId === pointer) pointer = undefined; });
  const nudge = amount => { target = Math.max(course.min, Math.min(course.max, target+amount)); };
  controller.children[0].addEventListener('click', () => nudge(-11));
  controller.children[1].addEventListener('click', () => nudge(11));
  node.addEventListener('keydown', event => {
    const keys = boat ? ['ArrowLeft','ArrowRight'] : ['ArrowUp','ArrowDown'];
    if (!running || !keys.includes(event.key)) return;
    event.preventDefault();
    nudge(event.key === keys[0] ? -6 : 6);
  });
  if (boat) terrain.querySelector('.hc-channel').style.setProperty('--channel-art', `url(${asset('harbor-race-channel.webp')})`);
  display();
}
