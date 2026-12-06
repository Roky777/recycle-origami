import { positionWater } from './workshop-water.js';

const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const centered = ({ x, y }, rx = 17, ry = 23) => Math.hypot((x - 50) / rx, (y - 51) / ry) <= 1;
const pointDistance = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * .62);

export function bindWorkshop(surface, { level, complete, cue, wrong }) {
  const mode = surface.dataset.gesture;
  if (!mode) return;
  const tool = surface.querySelector('.hf-tool');
  const pulpTiles = surface.querySelectorAll('#hf-pulp-coverage ellipse');
  const cells = [...surface.querySelectorAll('.hf-zone')].map((node, index) => ({
    node, x: Number(node.dataset.x), y: Number(node.dataset.y), progress: 0, tile: pulpTiles[index],
  }));
  const gauge = surface.querySelector('.hf-gesture-meter i');
  let pointer;
  let grip;
  let previous;
  let start;
  let angle;
  let sweep = 0;
  let duration = 0;
  let pourFrame = 0;
  let pourAt = 0;
  let atTarget = false;
  let finished = false;
  let cueAt = -Infinity;
  let furthest = 38;
  let lastTurn = 50;
  let siftDirection = 0;
  let swings = 0;
  const reachMultiplier = 1 + level * .14;

  function location(event) {
    const rect = surface.getBoundingClientRect();
    return { x: (event.clientX - rect.left) / rect.width * 100,
      y: (event.clientY - rect.top) / rect.height * 100 };
  }

  function place(node, point) {
    node.style.setProperty('--x', `${point.x}%`);
    node.style.setProperty('--y', `${point.y}%`);
  }

  function update(value) {
    const progress = clamp(value, 0, 1);
    surface.style.setProperty('--process', progress);
    if (gauge) gauge.style.width = `${progress * 100}%`;
    if (progress < 1 || finished) return;
    finished = true;
    cancelAnimationFrame(pourFrame);
    complete();
  }

  function dab(cell, amount) {
    cell.progress = Math.min(1, cell.progress + amount);
    cell.node.style.setProperty('--worked', cell.progress);
    cell.tile?.setAttribute('opacity', cell.progress);
    cell.node.classList.toggle('hf-done', cell.progress >= .98);
  }

  function playStroke() {
    const now = performance.now();
    if (now - cueAt < 145) return;
    cueAt = now;
    cue(mode === 'scrub' ? 'factory-scrub' : mode === 'stir' ? 'factory-stir' : 'factory-spread');
  }

  function stroke(point, distance) {
    if (mode === 'scrub' || mode === 'spread') {
      const reach = (mode === 'scrub' ? 5.6 : 5.4) * reachMultiplier;
      if (distance < .018) return;
      for (const cell of cells) {
        if (pointDistance(point, cell) <= reach) dab(cell, Math.min(distance, 2.9) / (mode === 'scrub' ? 9.2 : 5.4));
      }
      const coverage = cells.reduce((sum, cell) => sum + cell.progress, 0) / cells.length;
      if (mode === 'spread') surface.style.setProperty('--pulp-spread', coverage);
      update(coverage);
    } else if (mode === 'stir') {
      const radius = Math.hypot((point.x - 50) / 15, (point.y - 51) / 22);
      const next = radius > .34 && radius < 1.27 ? Math.atan2((point.y - 51) / 22, (point.x - 50) / 15) : undefined;
      if (angle !== undefined && next !== undefined) {
        sweep += Math.min(.52, Math.abs(Math.atan2(Math.sin(next - angle), Math.cos(next - angle))));

      }
      angle = next;
      update(sweep / (Math.PI * (2.0 - level * .13)));
    } else if (mode === 'roll' && Math.abs(point.y - 51) < 14 * reachMultiplier) {
      if (point.x < furthest + 10) furthest = Math.max(furthest, point.x);
      const p = clamp((furthest - 38) / 24, 0, 1);
      surface.style.setProperty('--rolled', `${p * 100}%`);
      update(p);
    } else if (mode === 'sift' && Math.abs(point.y - 51) < 23) {
      const x = clamp(point.x, 36, 64);
      const delta = x - lastTurn;
      if (Math.abs(delta) > 8) {
        const direction = Math.sign(delta);
        if (direction !== siftDirection) {
          swings++;
          surface.style.setProperty('--sift-shake', `${direction * 3}deg`);
          const grains = surface.querySelector('.hf-sift-grains');
          grains.classList.remove('hf-grains-fall');
          void grains.offsetWidth;
          grains.classList.add('hf-grains-fall');
        }
        siftDirection = direction;
        lastTurn = x;
      }
      surface.style.setProperty('--sift-offset', `${x - 50}cqw`);
      surface.style.setProperty('--sift-fill', Math.min(1, swings / 4));
      update(swings / 4);
    }
    if (distance > .42) playStroke();
  }

  function pour(now) {
    if (!atTarget || pointer === undefined || finished || !surface.isConnected) return;
    duration += pourAt ? Math.min(40, now - pourAt) : 0;
    pourAt = now;
    update(duration / 670);
    if (!finished) pourFrame = requestAnimationFrame(pour);
  }

  surface.addEventListener('pointerdown', event => {
    if (finished || pointer !== undefined || event.button !== 0) return;
    const hit = event.target.closest('[data-workshop-grip]');
    if (!hit || hit.classList.contains('hf-done') || !surface.contains(hit)) return;
    const point = location(event);
    grip = hit;
    grip.classList.add('hf-current-grip');
    pointer = event.pointerId;
    previous = start = point;
    angle = undefined;
    surface.setPointerCapture?.(event.pointerId);
    surface.classList.add('hf-working');
    event.preventDefault();
  });

  surface.addEventListener('pointermove', event => {
    if (finished || event.pointerId !== pointer) return;
    const point = location(event);
    const distance = pointDistance(previous, point);
    previous = point;
    if (mode === 'transfer' || mode === 'pour') {
      place(grip, point);
      if (mode === 'pour') {
        grip.classList.add('hf-pouring');
        const landing = positionWater(surface, grip);
        const planting = surface.dataset.workshopAction === 'water-plant';
        const inBounds = planting ? centered(landing, 10.3, 17) : centered(landing, 17, 22);
        surface.classList.toggle('hf-is-pouring', inBounds);
        if (inBounds && !atTarget) { pourAt = 0; pourFrame = requestAnimationFrame(pour); cue('pour'); }
        if (!inBounds) cancelAnimationFrame(pourFrame);
        atTarget = inBounds;
      }
    } else if (mode === 'lift') {
      update((start.y - point.y) / 21);
    } else if (mode === 'pick-twig') {
      place(grip, point);
      if (point.x >= 74 && point.y >= 40 && point.y <= 70) update(1);
    } else {
      if (tool) place(tool, { x: mode === 'sift' ? clamp(point.x, 36, 64) : clamp(point.x, 24, 79), y: mode === 'sift' ? 39 : mode === 'roll' ? 51 : clamp(point.y, 26, 76) });
      stroke(point, distance);
    }
  });

  function release(event) {
    if (event.pointerId !== pointer) return;
    pointer = undefined;
    atTarget = false;
    cancelAnimationFrame(pourFrame);
    surface.classList.remove('hf-working', 'hf-is-pouring');
    grip.classList.remove('hf-current-grip');
    if (!finished && event.type === 'pointerup' && mode === 'transfer' && centered(location(event), 17, 24)) {
      if (grip.dataset.incorrect) {
        grip.classList.remove('hf-reject');
        void grip.offsetWidth;
        grip.classList.add('hf-reject');
        wrong();
      } else {
        grip.classList.add('hf-deposited');
        update(1);
      }
    }
    if (!finished && mode === 'lift') update(0);
    if (!finished && mode === 'pick-twig') place(grip, { x: 53, y: 40 });
    if (mode === 'transfer' || mode === 'pour' || mode === 'sift') {
      const node = mode === 'sift' ? tool : grip;
      if (event.type !== 'pointerup') node.classList.add('hf-reset-position');
      place(node, { x: Number(node.dataset.homeX), y: Number(node.dataset.homeY) });
      node.classList.remove('hf-pouring');
      if (node.classList.contains('hf-reset-position')) {
        void node.offsetWidth;
        node.classList.remove('hf-reset-position');
      }
      if (mode === 'sift' && !finished) {
        surface.style.setProperty('--sift-offset', '0cqw');
        surface.style.removeProperty('--sift-shake');
      }
    }

  }

  surface.addEventListener('pointerup', release);
  surface.addEventListener('pointercancel', release);
  surface.addEventListener('lostpointercapture', release);
}
