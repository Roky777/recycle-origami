const points = value => value.split(' ').map(pair => pair.split(',').map(Number));
const clamp = x => Math.max(0, Math.min(x, 1));

export function bindPaperFold(board, fold, next, cue) {
  const grip = board.querySelector('.hc-fold-grip');
  const flap = board.querySelector('.hf-live-fold');
  const cutout = board.querySelector('.hc-flap-cut');
  const shadow = board.querySelector('.hc-fold-shadow');
  const guideButton = board.parentElement.querySelector('[data-watch-fold]');
  const [flat, folded] = (fold.flap ?? fold.morph).map(points);
  let pointer;
  let demo = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function paint(t) {
    const [sx,sy] = fold.from;
    const [tx,ty] = fold.to;
    const phase = fold.flap ? (1 - Math.cos(t * Math.PI)) / 2 : t;
    const lift = fold.flap ? Math.sin(t * Math.PI) : 0;
    const moving = flat.map(([x,y], i) => {
      const [endX,endY] = folded[i];
      const depth = Math.hypot(endX - x, endY - y) * lift;
      return [x + (endX-x) * phase - .04 * depth, y + (endY-y) * phase - .13 * depth];
    });
    const reset = t === 0;
    flap.setAttribute('points', reset ? '' : moving.map(point => point.join(',')).join(' '));
    flap.style.opacity = fold.morph ? Math.min(1, t * 5) : 1;
    cutout.setAttribute('points', !reset && fold.flap ? flat.map(point => point.join(',')).join(' ') : '');
    shadow.setAttribute('points', reset ? '' : moving.map(([x,y]) => `${x+lift*1.6},${y+lift*3}`).join(' '));
    shadow.style.opacity = lift * .27;
    if (grip) {
      grip.style.left = `${sx+(tx-sx)*t}%`;
      grip.style.top = `${sy+(ty-sy)*t}%`;
    }
  }

  function demonstrate(complete = false) {
    if (pointer !== undefined || demo) return;
    demo = true;
    board.classList.add('hc-demonstrating');
    guideButton.setAttribute('aria-disabled','true');
    cue('paper');
    let started;
    const finish = () => {
      if (complete && board.isConnected) return next();
      if (grip) paint(0);
      board.classList.remove('hc-demonstrating');
      guideButton.removeAttribute('aria-disabled');
      demo = false;
    };
    function frame(now) {
      if (!board.isConnected) return;
      started ??= now;
      const elapsed = now - started;
      if (elapsed >= 2200) return finish();
      const progress = clamp(elapsed / 980);
      paint(fold.unfold && elapsed > 1480 ? 1-clamp((elapsed-1480)/620) : progress);
      requestAnimationFrame(frame);
    }
    if (reduced) {
      paint(fold.unfold ? 0 : 1);
      setTimeout(finish,complete ? 80 : 700);
    } else requestAnimationFrame(frame);
  }
  guideButton.addEventListener('click', () => demonstrate());
  board.parentElement.querySelector('[data-auto-fold]')?.addEventListener('click', () => demonstrate(true));
  if (!grip) return;

  const location = event => {
    const bounds = board.getBoundingClientRect();
    return [(event.clientX-bounds.left) / bounds.width * 100, (event.clientY-bounds.top) / bounds.height * 100];
  };
  grip.addEventListener('pointerdown', event => {
    if (demo || pointer !== undefined || event.button !== 0) return;
    pointer = event.pointerId;
    grip.setPointerCapture(pointer);
    board.classList.add('hc-folding');
    event.preventDefault();
  });
  grip.addEventListener('pointermove', event => {
    if (event.pointerId !== pointer) return;
    const [x,y] = location(event);
    const [sx,sy] = fold.from;
    const [tx,ty] = fold.to;
    const dx = tx-sx, dy = ty-sy;
    paint(clamp(((x-sx)*dx + (y-sy)*dy) / (dx*dx+dy*dy)));
  });
  function release(event) {
    if (event.pointerId !== pointer) return;
    pointer = undefined;
    board.classList.remove('hc-folding');
    const [x,y] = location(event);
    const [tx,ty] = fold.to;
    const span = Math.hypot(tx-fold.from[0],ty-fold.from[1]);
    if (event.type === 'pointerup' && Math.hypot(x-tx,y-ty) <= Math.min(12,span*.42)) return next();
    paint(0);
  }
  grip.addEventListener('pointerup', release);
  grip.addEventListener('pointercancel', release);
  grip.addEventListener('lostpointercapture', release);
}
