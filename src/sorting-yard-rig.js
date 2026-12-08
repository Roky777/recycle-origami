import { paintedBins, paintedPanel, paintedBrow } from './sorting-painted-parts.js';

const ink = '#27313e';
const faceImage = (asset, name, x, y, width, height) =>
  `<image x="${x}" y="${y}" width="${width}" height="${height}" href="${asset(`beach-face-${name}.png`)}"/>`;
const eyes = (kind, asset, x, y, size, mirror = false) => `
  <g class="sort-eye" transform="translate(${x} ${y})">
    <g class="sort-eyelids">
      ${faceImage(asset, 'eye', -size - 2, -size, 2 * size + 4, 2 * size)}
      <g data-pupil>${faceImage(asset, 'pupil', -size * .54, -size * .6, size * 1.08, size * 1.2)}</g>
    </g>
    <g data-brow><g transform="scale(${mirror ? -1 : 1} 1)"><image x="${-size * 1.78}" y="${-size - 36}" width="${size * 3.51}" height="35" href="${asset(paintedBrow(kind))}"/></g></g>
  </g>`;

const enamel = {
  food: ['#ffd685', '#ed9348', '#a95835', '#fff0ae'],
  paper: ['#8ec5d7', '#467f9b', '#315b78', '#dff2df'],
  reuse: ['#bbcb82', '#7b9a70', '#486b61', '#e2e8ad'],
};

const designs = {
  food: {
    jaw: [74, 246, 145], mouth: '#271d26', eyes: [[128, 114, 18], [190, 109, 19]], eyesOnLid: true,
    panels: {
      side: `<path fill="url(#shade)" d="M33 147 76 121 214 141 205 308 77 327 39 307Q28 290 33 147Z"/>
        <path d="M50 161 46 284q0 10 9 15" fill="none" stroke="#efb276" stroke-width="2.5"/>
        <path d="m43 176 2 35m9 13 1 10m-10 22 2 8" stroke="#e1a069" stroke-width="1.6"/>`,
      front: `<path fill="url(#paint)" d="M78 129Q156 112 265 135L265 289Q256 316 213 322L79 326Q64 307 64 283Z"/>
        <path d="M78 149Q147 164 257 148M81 170 75 281q0 13 8 21" stroke="#ffe3a0" stroke-width="3" fill="none"/>
        <path d="M67 267q74 36 197-1v22q-13 31-50 33l-134 4-10-23Z" fill="url(#screen)" stroke="none"/>
        <path d="m83 189-1 16m9 78 2 5m145-30-2 10m-20 32-13 2m34-115-3 7" stroke="#f9d093" stroke-width="2.3"/>`,
      base: `<path fill="#9a563a" d="m42 302 34 17 142-4 44-21-4 22-37 16-139 6-32-21Z"/>
        <path stroke="#eaa262" d="m77 322 142-4 34-14" fill="none" stroke-width="2.4"/>`,
      badge: `<path fill="#f6bd6b" stroke="#914f38" stroke-width="1.9" d="m128 235 22-17 29 3 19 20-19 25-31 2Z"/>
        <path fill="none" stroke="#87553a" stroke-width="2.8" d="M145 249q12-23 35-21-2 20-21 25m-5-2 16-15"/>
        <circle fill="#f5d896" stroke="#986246" stroke-width="1.2" cx="138" cy="240" r="2.7"/>`,
      lid: `<path fill="url(#shade)" d="M33 147Q32 80 75 57Q120 31 203 56Q252 72 263 135L231 158 85 161Z"/>
        <path fill="url(#paint)" d="M64 147Q66 79 105 58Q141 39 205 58Q253 74 263 135L231 157 85 161Z"/>
        <path d="M77 124Q83 87 106 77" stroke="#ffeab0" fill="none" stroke-width="4"/>
        <path d="M195 65q34 15 46 35l-12-8q-14-19-34-27Z" fill="#d88d54" stroke="none"/>`,
      lip: `<path fill="#c47745" d="M66 144Q156 156 263 131L263 143Q165 171 72 157Z"/>
        <path d="M76 147q92 13 173-10" stroke="#f7c279" stroke-width="2.5" fill="none"/>`,
      hinge: `<path fill="#a66a47" d="m42 145 17 4-1 14-17-5Z"/><circle cx="50" cy="154" r="3.4" fill="#f2be7e" stroke-width="1.6"/>`,
      rim: '<path d="M73 153Q156 168 246 145" fill="none" stroke="#efb46c" stroke-width="5"/>',
    },
  },
  paper: {
    jaw: [60, 252, 151], mouth: '#172939', eyes: [[115, 111, 19], [196, 112, 19]],
    panels: {
      side: `<path fill="url(#shade)" d="M40 62 76 39 265 49 287 71 275 294 253 317 55 317 36 297Z"/>
        <path d="m49 86-6 187m1-72 5-2" fill="none" stroke="#7cabb9" stroke-width="2.4"/>`,
      front: `<path fill="url(#paint)" d="M63 71 287 71 275 293 253 312 55 312 51 291Z"/>
        <path d="M65 100 60 290M77 81l189-1" stroke="#b5dde0" fill="none" stroke-width="2.5"/>
        <path d="M232 74h53l-8 216-20 16-37 2 12-23Z" fill="url(#screen)" stroke="none"/>
        <path d="m266 197-1 18m-2 6-1 7m-176 56h16m-35-30 1 7" stroke="#95bdcf" fill="none" stroke-width="2.1"/>`,
      base: `<path fill="#315e7a" d="M38 286 57 303 275 303 271 330 249 342 52 342 35 326Z"/>
        <path d="M53 312h209M59 325l175 1" stroke="#6394aa" fill="none" stroke-width="2.1"/>`,
      crown: `<path fill="#a0cdd4" d="M39 63 77 41 265 49 287 71 64 75Z"/>
        <path d="m77 47 181 8m-198 9 15-8" stroke="#e4ede5" fill="none" stroke-width="2.6"/>`,
      badge: `<path fill="#a9c9cc" stroke="#437890" stroke-width="2.3" d="m118 219 67 2-1 43-67-2Z"/>
        <path d="m130 231 40 1m-40 10 32 1m-32 8 21 1" stroke="#547b8b" fill="none" stroke-width="2"/>
        <circle fill="#dae5da" stroke="none" cx="123" cy="224" r="1.9"/>`,
      lid: '<path fill="url(#paint)" d="M58 141 251 145 258 154 250 166 66 164 57 157Z"/>',
      lip: '<path d="m71 149 159 4" stroke="#e0eddb" fill="none" stroke-width="3.6"/>',
      hinge: `<path fill="#556e7d" d="m55 146 14 1-1 11-13-1Z"/><circle cx="62" cy="152" r="2.7" fill="#bfd6cd" stroke-width="1.4"/>`,
      rim: '<path d="m65 163 183 5" stroke="#316d82" fill="none" stroke-width="6"/>',
    },
  },
  reuse: {
    jaw: [57, 234, 130], mouth: '#20332e', eyes: [[101, 105, 18], [168, 106, 18]], eyesOnLid: true,
    panels: {
      'rear-wheel': `<ellipse fill="#33474d" cx="245" cy="308" rx="27" ry="34"/>
        <ellipse fill="#a49b62" cx="251" cy="310" rx="12" ry="16"/>
        <path d="m257 288 6 6m-1 5 7 5m-5 7 5 4m-7 6 4 4m-13-21 1 7" stroke="#ded19a" fill="none" stroke-width="2"/>`,
      'front-wheel': `<ellipse fill="#33474d" cx="96" cy="314" rx="18" ry="23"/>
        <ellipse fill="#bbb266" cx="97" cy="316" rx="7" ry="9"/><path d="m101 302 4 4m-7 7-2 3" stroke="#efe1a3" fill="none" stroke-width="1.7"/>`,
      base: '<path fill="#455c55" d="m79 277 149-1 24 10-8 22-39 16-118-12Z"/>',
      side: `<path fill="url(#shade)" d="M50 136 203 114 274 140 263 285 226 316 84 310Z"/>
        <path d="m252 161-8 106m8-43-1 10" fill="none" stroke="#86a487" stroke-width="2.5"/>`,
      front: `<path fill="url(#paint)" d="M50 136 220 143 225 300 209 320 85 310Z"/>
        <path d="M73 267Q146 295 224 275L224 300 207 318 87 308Z" fill="url(#screen)" stroke="none"/>
        <path d="M68 168 85 264" fill="none" stroke="#d9e3a1" stroke-width="3.2"/>
        <path d="m203 173 1 14m-85 104 12 1m-8-7 7 1m-33-50 2 7" stroke="#b7ca93" fill="none" stroke-width="2.4"/>`,
      badge: `<path fill="#e1bf72" stroke="#526b51" stroke-width="2" d="m123 221 48-4 16 17-10 21-47 4-14-21Z"/>
        <path fill="none" stroke="#687b59" stroke-width="3" d="m134 236 32-2m-11-8 12 8-9 10"/>`,
      lid: `<path fill="url(#shade)" d="M53 119Q57 78 79 66L221 70Q260 78 267 117L273 134 222 151 55 142 45 130Z"/>
        <path fill="url(#paint)" d="M47 120Q50 80 80 65L201 68Q230 79 234 122L220 146 54 139Z"/>
        <path d="M61 105q7-18 22-25" stroke="#e3e7a9" fill="none" stroke-width="3.3"/>`,
      lip: `<path fill="#bbc990" d="M47 120 224 126 268 115 273 130 223 146 54 139 45 131Z"/>
        <path d="m60 125 162 7 39-9" stroke="#e1e7a7" fill="none" stroke-width="2.5"/>`,
      hinge: `<path fill="#69896b" d="m242 139 16-7-1 13-15 6Z"/><circle cx="249" cy="141" r="2.8" stroke-width="1.4" fill="#cad09a"/>`,
      rim: '<path d="M55 142 221 151 252 140" stroke="#a6b980" fill="none" stroke-width="5"/>',
    },
  },
};

const binWidth = 320;
const binHeight = 360;
const outline = `fill="none" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"`;

function fittedPaintMark(kind, asset) {
  // Corners follow each front panel, leaving the mouth, bottom trim and wheels clear.
  const [a,b,c,d] = {
    food: [[89,198],[242,197],[234,291],[99,291]],
    paper: [[96,177],[245,177],[245,270],[96,270]],
    reuse: [[68,172],[211,177],[197,268],[80,262]],
  }[kind];
  const image = matrix => `<image width="1" height="1" preserveAspectRatio="none" transform="matrix(${matrix.join(' ')})" href="${asset(`harbor-bin-${kind}-paint.png`)}"/>`;
  return `<g data-bin-plaque opacity=".91">
    <defs><clipPath id="plaque-a-${kind}"><polygon points="${[a,b,c].map(p=>p.join(',')).join(' ')}"/></clipPath>
    <clipPath id="plaque-b-${kind}"><polygon points="${[a,c,d].map(p=>p.join(',')).join(' ')}"/></clipPath></defs>
    <g clip-path="url(#plaque-a-${kind})">${image([b[0]-a[0],b[1]-a[1],c[0]-b[0],c[1]-b[1],...a])}</g>
    <g clip-path="url(#plaque-b-${kind})">${image([c[0]-d[0],c[1]-d[1],d[0]-a[0],d[1]-a[1],...a])}</g>
  </g>`;
}

export function binRig(kind, asset) {
  const design = paintedBins[kind];
  const face = design.eyes.map(([x, y, size], i) => eyes(kind, asset, x, y, size, i === 1)).join('');
  const teeth = Array.from({ length: { food: 1, paper: 3, reuse: 2 }[kind] }, () => faceImage(asset, 'tooth', 0, 0, 15, 15)).join('');
  const layer = name => design.cuts[name] ? `<image data-panel="${name}" width="${binWidth}" height="${binHeight}" href="${asset(paintedPanel(kind, name))}"/>` : '';
  // Painted on the body, below the mouth: markings never follow the hinged lid.
  const plaque = fittedPaintMark(kind, asset);
  return `<svg class="sort-rig" data-rig="${kind}" viewBox="0 0 ${binWidth} ${binHeight}" aria-hidden="true" ${outline}>
    <defs>
      <clipPath id="sorting-mouth-${kind}"><path data-mouth-clip/></clipPath>
      <linearGradient id="sorting-throat-${kind}" x2="0" y2="1">
        <stop stop-color="#171820"/><stop offset=".57" stop-color="${designs[kind].mouth}"/><stop offset="1" stop-color="#423139"/>
      </linearGradient>
    </defs>
    <g data-undercarriage>${layer('rear-wheel')}${layer('front-wheel')}</g>
    <g data-body>${layer('side')}${layer('front')}${layer('base')}${layer('crown')}${plaque}${design.eyesOnLid ? '' : face}
      <g data-mouth clip-path="url(#sorting-mouth-${kind})">
        <path data-cavity fill="url(#sorting-throat-${kind})" stroke="none"/>
        <g data-jaw-mesh stroke="none" opacity=".43"></g>
        <g data-tongue>${faceImage(asset, 'tongue', -33, -12, 66, 14)}</g>
        <g data-teeth>${teeth}</g>
      </g>
      <g data-lid>${layer('lid')}${design.eyesOnLid ? face : ''}</g>
      <circle data-drop-anchor r=".2" stroke="none"/>
    </g>
  </svg>`;
}

const parts = new WeakMap();
const closed = 0;
// The corners and hinge row are pinned. The center of the inner rim takes
// most of the jaw motion, with shared vertices across adjoining triangles.
const rimMesh = [
  [0,.13,0], [.29,-.02,.2], [.69,-.04,.21], [1,.07,0],
  [.055,.23,.1], [.31,.28,.26], [.68,.29,.3], [.94,.21,.09],
];
const rimFaces = [
  [0,1,4], [1,5,4], [1,2,5], [2,6,5], [2,3,6], [3,7,6],
];
const beats = {
  happy: [[0,closed],[.17,1],[.23,1],[.27,.04],[.35,.41],[.42,.06],[.49,.38],[.56,.04],[.65,.24],[.71,.03],[.79,.43],[.89,.17],[1,closed]],
  reject: [[0,closed],[.17,.93],[.23,.87],[.33,.03],[.45,.29],[.51,.02],[.58,.11],[.63,1],[.68,.90],[.76,.46],[.85,.13],[1,closed]],
  startled: [[0,closed],[.19,.44],[.4,.32],[.64,.06],[1,closed]],
  talk: [[0,closed],[.27,.55],[.46,.15],[.68,.34],[1,closed]],
  curious: [[0,closed],[.30,.12],[.58,.22],[1,closed]],
  watch: [[0,closed],[.35,.29],[.62,.04],[1,closed]],
};

export function attachRig(bin) {
  if (parts.has(bin)) return;
  const svg = bin.querySelector('[data-rig]');
  const nodes = Object.fromEntries(['body','mouth','mouth-clip','cavity','tongue','teeth','lid','drop-anchor','jaw-mesh','undercarriage'].map(name => [name, svg.querySelector(`[data-${name}]`)]));
  const panels = Object.fromEntries([...svg.querySelectorAll('[data-panel]')].map(node => [node.dataset.panel, node]));
  const pupils = [...svg.querySelectorAll('[data-pupil]')];
  const brows = [...svg.querySelectorAll('[data-brow]')];
  const config = paintedBins[svg.dataset.rig];
  const teeth = [...nodes.teeth.children];
  const mesh = rimFaces.map((_, i) => {
    const face = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    face.setAttribute('fill', i < 2 ? '#854c49' : i < 4 ? '#9c5b56' : '#6a4145');
    return nodes['jaw-mesh'].appendChild(face);
  });
  const part = { nodes, panels, teeth, mesh, pupils, brows, kind: svg.dataset.rig, config, amount: closed, hover: false, frame: 0 };
  parts.set(bin, part);
  draw(part, closed);
  aimRig(bin);
}

function rotatePoint([x, y], [cx, cy], degrees) {
  const radians = degrees * Math.PI / 180;
  return [cx + (x - cx) * Math.cos(radians) - (y - cy) * Math.sin(radians),
    cy + (x - cx) * Math.sin(radians) + (y - cy) * Math.cos(radians)];
}

function quadratic([start, handle, end], t) {
  return start.map((value, i) => (1 - t) ** 2 * value + 2 * t * (1 - t) * handle[i] + t ** 2 * end[i]);
}

function opening(config, amount) {
  if (config.slot) {
    const { left, right, top, bottom } = config.slot;
    const center = (left + right) / 2;
    return {
      upper: [[left, top], [center, top - .6], [right, top + .5]],
      lower: [[left + .8, bottom - 1.3], [center, bottom + amount * 38], [right + 1.4, bottom]],
      lidTransform: `translate(0 ${top}) scale(1 ${1 - amount * .88}) translate(0 ${-top})`,
    };
  }

  const rotation = config.swing * amount;
  const upper = config.seam.map(point => rotatePoint(point, config.pivot, rotation));
  const lower = config.seam.map(([x,y], index) => [x, y + amount * (index === 1 ? 5 : 1.6)]);
  return {
    upper, lower,
    lidTransform: `rotate(${rotation} ${config.pivot.join(' ')})`,
  };
}

function draw(part, amount, expression = 0, lean = 0, recoil = 0) {
  const { nodes, panels, config, kind, brows } = part;
  const { upper, lower, lidTransform } = opening(config, amount);
  const [[ax, ay], [bx, by], [cx, cy]] = upper;
  const [[dx, dy], [ex, ey], [fx, fy]] = lower;
  const cavity = `M${ax} ${ay}Q${bx} ${by} ${cx} ${cy}Q${fx-1} ${(cy+fy)/2} ${fx} ${fy}Q${ex} ${ey} ${dx} ${dy}Q${ax+1} ${(dy+ay)/2} ${ax} ${ay}Z`;
  nodes.cavity.setAttribute('d', cavity);
  nodes['mouth-clip'].setAttribute('d', cavity);
  nodes.mouth.setAttribute('opacity', Math.min(1, amount * 12));
  nodes.lid.setAttribute('transform', lidTransform);
  const [center, centerY] = quadratic(lower, .51);
  const vertices = rimMesh.map(([u,v,weight]) => {
    const top = quadratic(upper, .025 + u * .95);
    const bottom = quadratic(lower, .025 + u * .95);
    const blend = Math.max(0, Math.min(1, v + .33 * weight * amount));
    return top.map((value, i) => value + (bottom[i] - value) * blend).join(',');
  });
  part.mesh.forEach((face, i) => face.setAttribute('points', rimFaces[i].map(vertex => vertices[vertex]).join(' ')));
  nodes.tongue.setAttribute('opacity', Math.max(0, (amount - .16) * 1.8));
  nodes.tongue.setAttribute('transform', `translate(${center} ${centerY - 1}) scale(${.72 + .37 * amount} ${.29 + .86 * amount})`);
  const toothPlaces = kind === 'food' ? [.61] : kind === 'paper' ? [.38,.49,.6] : [.39,.69];
  toothPlaces.forEach((t, i) => {
    const [x,y] = quadratic(upper, t);
    part.teeth[i].setAttribute('transform', `translate(${x-6} ${y+.4}) scale(1 ${.32 + amount * .60})`);
  });

  const squash = recoil * .085 + amount * .023;
  nodes.body.setAttribute('transform', `translate(${center} 315) rotate(${lean * (kind === 'paper' ? 4.5 : 7)}) translate(0 ${-Math.max(0, expression) * 7}) scale(${1 + squash * .68} ${1 - squash}) translate(${-center} -315)`);
  if (config.wheelPivots) {
    nodes.undercarriage.setAttribute('transform', `translate(${lean * 3} 0)`);
    panels['rear-wheel'].setAttribute('transform', `rotate(${lean * 9} ${config.wheelPivots[1].join(' ')})`);
    panels['front-wheel'].setAttribute('transform', `rotate(${lean * 14} ${config.wheelPivots[0].join(' ')})`);
  }
  const upperCenter = quadratic(upper, .51);
  nodes['drop-anchor'].setAttribute('cx', (upperCenter[0] + center) / 2);
  nodes['drop-anchor'].setAttribute('cy', (upperCenter[1] + centerY) / 2 - 1);
  for (const [i,brow] of brows.entries()) {
    const arch = expression * (i ? 10 : 19);
    const turn = amount * (i ? 11 : -13) + expression * (i ? -19 : 24);
    brow.setAttribute('transform', `translate(${i ? expression * 4 : -expression * 3} ${-amount * 6 - arch}) rotate(${turn} 0 -26)`);
  }
  part.amount = amount;
}

export function aimRig(bin, x, y = .32) {
  const part = parts.get(bin);
  if (!part) return;
  const gaze = x ?? (part.kind === 'food' ? .31 : part.kind === 'reuse' ? -.31 : 0);
  for (const pupil of part.pupils) pupil.setAttribute('transform', `translate(${gaze * 7} ${y * 5})`);
}

export function playRig(bin, action, duration, reduced) {
  const part = parts.get(bin);
  if (!part) return;
  const points = beats[action];
  if (!points) return;
  cancelAnimationFrame(part.frame);
  if (reduced) return draw(part, closed);
  const start = performance.now();
  const initial = part.amount;
  function frame(now) {
    const time = Math.min(1, (now - start) / duration);
    const next = points.findIndex(([at]) => at >= time && at > 0);
    const [from, a] = points[next - 1];
    const [to, b] = points[next];
    const step = (time - from) / (to - from);
    const eased = step * step * (3 - 2 * step);
    const value = next === 1 ? initial : a;
    const pulse = Math.sin(time * Math.PI);
    const mouth = value + (b - value) * eased;
    const recoil = action === 'reject' ? pulse * Math.sin(time * Math.PI * 9) : action === 'happy' ? (pulse - mouth) * .48 : 0;
    let expression = pulse * .56;
    let sway = pulse * Math.sin(time * Math.PI * (part.kind === 'paper' ? 3 : 5)) * .48;
    if (action === 'happy') expression += mouth * .5 + .32 * Math.sin(time * Math.PI) ** 5;
    if (action === 'reject') {
      expression = pulse * (Math.sin(time * Math.PI * 4) * .95 - .19);
      sway = pulse * (Math.sin(time * Math.PI * 8) * .65 + Math.sin(time * Math.PI * 3) * .52);
    }
    draw(part, mouth, expression, sway, recoil);
    if (time < 1 && bin.isConnected) part.frame = requestAnimationFrame(frame);
  }
  part.frame = requestAnimationFrame(frame);
}

export function approachRig(bin, hover, reduced) {
  const part = parts.get(bin);
  if (!part || part.hover === hover) return;
  part.hover = hover;
  cancelAnimationFrame(part.frame);
  if (reduced) return;
  const start = performance.now();
  const initial = part.amount;
  const goal = hover ? .69 : closed;
  function frame(now) {
    const t = Math.min(1, (now - start) / 140);
    draw(part, initial + (goal - initial) * (1 - (1 - t) ** 2));
    if (t < 1 && bin.isConnected) part.frame = requestAnimationFrame(frame);
  }
  part.frame = requestAnimationFrame(frame);
}

const scraps = {
  'ranger-field-paper.webp': '<path fill="#e9e2c9" d="m21 16 46-4 11 18-3 51-50 7-12-17Z"/><path fill="#faf2de" d="m65 13-4 24 16-7Z"/><path d="m28 47 30-4m-29 12 30-4m-28 13 20-3" stroke="#90968b" fill="none"/>',
  'ranger-paper-offcut.webp': '<path fill="#dcc386" d="m15 27 35 3 17-15 19 32-15 25-35 5Z"/><path d="m23 40 41-3m-35 14 39-6m-32 16 20-4" stroke="#a89265" fill="none"/>',
  'ranger-field-peel.webp': '<path fill="#ebb84d" d="M47 16h9l-2 20q2 20 34 22-3 15-19 13-13-2-19-18-7 22-37 23-8-5 3-11 21-7 23-26l3-18Z"/><path d="M51 40q4 26-10 38" fill="none" stroke="#956543"/><path fill="#946245" d="m47 16 9 1 3 7-12 2Z"/>',
  'ranger-field-pot.webp': '<path fill="#be7355" d="m24 31 8 49q21 10 42-1l8-48Z"/><path fill="#cc8a6c" d="m28 35 4 39q11 6 23 4V39Z"/><ellipse fill="#d5926e" cx="53" cy="29" rx="33" ry="14"/><ellipse fill="#664543" cx="53" cy="28" rx="24" ry="8"/>',
  'ranger-field-core.webp': '<path fill="#f0dba8" d="M24 23q26 8 51 1-18 28-3 45-20 18-46-1 13-17-2-45Z"/><path fill="#c66f52" d="M22 25q3-14 34-12 19 0 22 12-14 10-31 3-13 5-25-3zm3 45q13-8 27-2 7-4 20 1l5 6q-10 12-22 6-17 6-30-4Z"/><path d="M51 14q0-7 9-10" fill="none"/>',
};

const scrapPng = file => `beach-${file.replace(/^ranger-/, '').replace(/\.webp$/, '')}.png`;
const panelFile = (kind, name) => `beach-bin-${kind}-${name}.png`;
const panelEntries = Object.entries(designs).flatMap(([kind, design]) =>
  Object.entries(design.panels).map(([name, contents]) => ({ kind, file: panelFile(kind, name), contents })));
const faceSprites = {
  eye: [44, 42, '<ellipse cx="22" cy="21" rx="19" ry="17" fill="#b6a799" stroke="#27313e" stroke-width="3"/><ellipse cx="22" cy="19" rx="17" ry="14" fill="#fff3d9"/>'],
  pupil: [25, 26, '<ellipse cx="12.5" cy="13" rx="10" ry="11" fill="#23353d"/><circle cx="9" cy="9" r="3" fill="#fff7e5"/>'],
  'brow-food': [48, 24, '<path d="M2 19Q10 6 22 7q10-1 18 5 5 2 6-3 2 6-4 8-7 1-14-2Q18 10 2 19Z" fill="#543128"/><path d="M11 13q10-5 20-2" stroke="#c67d47" stroke-width="1.4" fill="none"/>'],
  'brow-paper': [48, 24, '<path fill="#d7e2de" stroke="#344f62" stroke-width="1.9" d="M3 20Q15 4 36 5l-4 4 12-1-5 5 7 1q-13 8-25 3Z"/><path fill="none" stroke="#839da7" stroke-width="1.5" d="M11 17q13-6 22-6"/>'],
  'brow-reuse': [48, 24, '<path fill="#304b39" d="M3 19Q11 7 17 5q12-5 27 6l2 5q-17-9-24-4-6 2-19 7Z"/><path fill="none" stroke="#8eaa75" stroke-width="2" d="M16 9q8-4 16-1"/>'],
  tooth: [15, 15, '<path fill="#fff1d5" stroke="#5c413a" stroke-width="1.4" d="M2 1h11l-1 9q-3 5-9 1Z"/>'],
  tongue: [66, 14, '<path fill="#ce8071" d="M2 12Q10 4 26 4q6-2 11 1Q50 2 64 12q-36 4-62 0Z"/><path d="M36 5l4 3" stroke="#a75857" fill="none"/>'],
};

const bagSprites = {
  'beach-bag-back.png': '<path fill="#9d6641" d="m34 56 22-27 43 4 51-13 94 13 16 27-23 52-186 3Z"/><path fill="#553a39" d="m40 59 25-19 78 1 61-5 44 19-9 42-186 2Z"/><path fill="#d59855" d="m38 63 28-17 13 13-20 32-13 33Z"/><path fill="#b97b48" d="m236 54 11-10 16 19-13 51-12-29Z"/>',
  'beach-bag-front.png': '<path fill="#bd804c" d="m37 68 33 15 162-1 32-17 7 112-30 21-174-2-34-15Z"/><path fill="#e5b371" d="m37 68 37 16 64 7 70-4 25-6 10 110-19 8-154-3-37-15Z"/><path fill="#f2c783" d="m38 66 38 13 63 7 68-3 29-9 28-11-2 13-25 12-26 8-71 4-67-8-35-13Z"/><path fill="#be8b5b" stroke="none" d="M122 162q12-31 46-40-1 18-12 32-12 14-33 16l-13 11-4-4Z"/><path d="m64 105-10 61m163-58 8 66m-105-7 29-31" fill="none" stroke="#9b6a50" stroke-width="2.4"/>',
};

const effects = {
  star: '<path fill="#ffcf61" stroke="#9d673a" stroke-width="1.6" d="m24 1 5.8 15.1 16.3 1.5-12.4 10.6 3.7 16.4L24 36l-13.4 8.6 3.7-16.4L1.9 17.6l16.3-1.5Z"/><path fill="#fff1ad" d="m24 7-3 12-12 1 11 5-3 8 8-6 5-7-4 1Z"/>',
  glint: '<path fill="#fff1ab" stroke="#e59d5c" stroke-width="1" d="M24 2q0 19 22 22-22 1-22 22Q21 26 2 24 21 22 24 2Z"/>',
  puff: '<path fill="#e4f6ed" stroke="#528496" stroke-width="1.8" d="M11 36C0 36 1 20 10 20c-2-12 17-15 20-4 12-3 20 12 11 18-4 4-12 1-13 0-5 5-14 5-17 2Z"/>',
  crumb: '<path fill="#f39467" d="m21 9 15 6 1 14-9 7-15-3-5-10Z"/><path fill="#ffbf7e" d="m17 14 9 2-7 8-4-3Z"/>',
};

export const sortingSpriteFiles = [
  ...Object.keys(paintedBins).map(kind => `harbor-bin-${kind}-paint.png`),
  ...Object.entries(paintedBins).flatMap(([kind, rig]) => [paintedBrow(kind), ...Object.keys(rig.cuts).map(panel => paintedPanel(kind, panel))]),
  ...Object.keys(scraps).map(scrapPng),
  ...Object.keys(faceSprites).filter(name => !name.startsWith('brow-')).map(name => `beach-face-${name}.png`),
  ...Object.keys(bagSprites),
  ...Object.keys(effects).map(name => `beach-fx-${name}.png`),
];

export function scrapRig(file, asset) {
  return `<img class="sort-scrap" alt="" draggable="false" src="${asset(file.endsWith('.png') ? file : scrapPng(file))}">`;
}

export function sortingSpriteSources() {
  const svg = (width, height, attributes, contents) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" ${attributes}>${contents}</svg>`;
  const layers = panelEntries.map(({ kind, file, contents }) => {
    const [lit, mid, dark, edge] = enamel[kind];
    const material = `<defs>
      <linearGradient id="paint" x1=".17" x2=".71" y1="0" y2="1">
        <stop stop-color="${edge}"/><stop offset=".09" stop-color="${lit}"/><stop offset=".62" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/>
      </linearGradient>
      <linearGradient id="shade" x2="1" y2=".7"><stop stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
      <pattern id="screen" width="3.3" height="3.3" patternUnits="userSpaceOnUse">
        <path d="M0 0h3.3v3.3H0z" fill="${dark}" opacity=".28"/><circle cx=".85" cy=".85" r=".55" fill="#263546" opacity=".24"/>
      </pattern>
    </defs>`;
    return [file, svg(binWidth, binHeight, outline, material + contents)];
  });
  const items = Object.entries(scraps).map(([file, contents]) => [
    scrapPng(file), svg(100, 100, 'fill="none" stroke="#3b4447" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"', contents),
  ]);
  const faces = Object.entries(faceSprites).map(([name, [width, height, contents]]) => [`beach-face-${name}.png`, svg(width, height, '', contents)]);
  const bags = Object.entries(bagSprites).map(([file, contents]) => [file, svg(300, 205, outline, contents)]);
  const particles = Object.entries(effects).map(([name, contents]) => [`beach-fx-${name}.png`, svg(48, 48, '', contents)]);
  return Object.fromEntries([...layers, ...items, ...faces, ...bags, ...particles]);
}
