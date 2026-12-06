const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const centered = ({ x, y }, rx = 17, ry = 23) => Math.hypot((x - 50) / rx, (y - 51) / ry) <= 1;
const pointDistance = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * .62);

export function bindWorkshop(surface, { level, complete, cue, wrong }) {
  const mode = surface.dataset.gesture;
  if (!mode) return;
  const tool = surface.querySelector('.hf-tool');
  const cells = [...surface.querySelectorAll('.hf-zone')].map(node => ({
    node, x: Number(node.dataset.x), y: Number(node.dataset.y), progress: 0,
  }));
  const gauge = surface.querySelector('.hf-gesture-meter i');
  let pointer;
  let grip;
  let previous;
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
  let fold;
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
    if (gauge) gauge.style.width = `${progress * 100}%`;
    if (progress < 1 || finished) return;
    finished = true;
    cancelAnimationFrame(pourFrame);
    complete();
  }

  function dab(cell, amount) {
    cell.progress = Math.min(1, cell.progress + amount);
    cell.node.style.setProperty('--worked', cell.progress);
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
        surface.style.setProperty('--swirl-angle', `${sweep * 57}deg`);
      }
      angle = next;
      update(sweep / (Math.PI * (2.0 - level * .13)));
    } else if (mode === 'roll' && Math.abs(point.y - 51) < 14 * reachMultiplier) {
      if (point.x < furthest + 10) furthest = Math.max(furthest, point.x);
      const p = clamp((furthest - 38) / 24, 0, 1);
      surface.style.setProperty('--rolled', `${p * 100}%`);
      update(p);
    } else if (mode === 'sift' && Math.abs(point.y - 51) < 23) {
      const x = clamp(point.x, 32, 68);
      const delta = x - lastTurn;
      if (Math.abs(delta) > 8) {
        const direction = Math.sign(delta);
        if (direction !== siftDirection) {
          swings++;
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
    previous = point;
    angle = undefined;
    if (mode === 'fold') fold = cells.find(cell => cell.node === hit);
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
        const inBounds = centered(point, 19, 23);
        grip.classList.toggle('hf-pouring', inBounds);
        surface.classList.toggle('hf-is-pouring', inBounds);
        if (inBounds && !atTarget) { pourAt = 0; pourFrame = requestAnimationFrame(pour); cue('pour'); }
        if (!inBounds) cancelAnimationFrame(pourFrame);
        atTarget = inBounds;
      }
    } else if (mode === 'fold') {
      if (fold && fold.progress < 1) {
        const progress = clamp(pointDistance(fold, point) / 10, 0, 1);
        fold.node.style.setProperty('--fold-preview', progress);
        fold.node.style.setProperty('--fold-x', `${(50 - fold.x) * progress * .58}cqw`);
        fold.node.style.setProperty('--fold-y', `${(51 - fold.y) * progress * .58}cqh`);
      }
    } else {
      if (tool) place(tool, { x: clamp(point.x, 24, 79), y: mode === 'roll' || mode === 'sift' ? 51 : clamp(point.y, 26, 76) });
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
    if (!finished && event.type === 'pointerup' && mode === 'fold' && fold && centered(location(event), 9, 12)) {
      dab(fold, 1);
      update(cells.filter(cell => cell.progress === 1).length / cells.length);
      playStroke();
    }
    if (mode === 'transfer' || mode === 'pour' || mode === 'sift') {
      const node = mode === 'sift' ? tool : grip;
      if (event.type !== 'pointerup') node.classList.add('hf-reset-position');
      place(node, { x: Number(node.dataset.homeX), y: Number(node.dataset.homeY) });
      node.classList.remove('hf-pouring');
      if (node.classList.contains('hf-reset-position')) {
        void node.offsetWidth;
        node.classList.remove('hf-reset-position');
      }
      if (mode === 'sift') surface.style.setProperty('--sift-offset', '0cqw');
    }
    if (fold && fold.progress < 1) {
      for (const property of ['--fold-preview', '--fold-x', '--fold-y']) fold.node.style.removeProperty(property);
    }
    fold = undefined;
  }

  surface.addEventListener('pointerup', release);
  surface.addEventListener('pointercancel', release);
  surface.addEventListener('lostpointercapture', release);
}
