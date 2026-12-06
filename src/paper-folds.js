import { squareCrafts } from './origami-models.js';

const sheet = ['30,10 70,10 70,90 30,90'];
const planeSheet = ['23,11 77,11 77,89 23,89'];
const planeLeft = ['23,11 50,11 23,38','50,38 50,11 23,38'];
const planeRight = ['77,11 50,11 77,38','50,38 50,11 77,38'];
const planeCorners = ['50,11 77,38 77,89 23,89 23,38', planeLeft[1], planeRight[1]];
const planeNarrowLeft = ['23,38 50,11 23,76','50,49 50,11 23,76'];
const planeNarrowRight = ['77,38 50,11 77,76','50,49 50,11 77,76'];
const planeBody = ['50,11 77,76 77,89 23,89 23,76', planeNarrowLeft[1], planeNarrowRight[1]];
const planeSide = ['50,11 77,76 77,89 50,89'];
const wing = ['53,18 77,76 77,89 53,89','53,18 29,76 29,89 53,89'];
const half = ['30,30 70,30 70,70 30,70'];
const center = [50,10,50,90];
const halfCenter = [50,30,50,70];
const hat = ['50,30 70,50 70,70 30,70 30,50', '50,30 50,50 30,50', '50,30 70,50 50,50'];
const hatUp = ['50,30 71,56 65,65 35,65 29,56', '30,55 70,55 65,65 35,65'];
const diamond = ['50,23 70,50 50,77 30,50', '50,23 70,50 50,51 30,50', '30,50 50,50 50,77'];
const triangle = ['50,24 72,70 28,70', '50,24 50,67 28,70'];
const smallDiamond = ['50,27 65,50 50,73 35,50', '50,27 50,73 35,50'];
const plane = ['12,68 88,25 57,70 49,84 45,70', '12,68 88,25 45,70', '45,70 88,25 49,84', '57,70 88,25 69,77'];
const boat = ['9,52 29,78 73,78 92,52 61,55 50,27 38,55', '29,78 39,57 50,27 62,56 73,78', '9,52 38,59 50,66 62,59 92,52 73,78 29,78'];

export const paperCrafts = {
  plane: {
    name: 'Paper plane', art: plane, verb: 'Fly', paper: 'rectangle', hue: 210,
    tip: 'Pinch the middle and give it a gentle throw with the wings level.',
    folds: [
      { say: 'Stand the paper tall. Bring the left edge to the right edge.', faces: planeSheet, from: [23,50], to: [77,50], crease: [50,11,50,89],
        flap: ['23,11 50,11 50,89 23,89','77,11 50,11 50,89 77,89'], unfold: true },
      { say: 'Fold the top-left corner to the center crease.', faces: planeSheet, from: [23,11], to: [50,38], guide: center, crease: [23,38,50,11], flap: planeLeft },
      { say: 'Fold the top-right corner to the center crease.', faces: ['50,11 77,11 77,89 23,89 23,38', planeLeft[1]],
        from: [77,11], to: [50,38], guide: center, crease: [50,11,77,38], flap: planeRight },
      { say: 'Fold the left slanted edge in to meet the center crease.', faces: planeCorners,
        from: [23,38], to: [50,49], guide: center, crease: [50,11,23,76], flap: planeNarrowLeft },
      { say: 'Bring the right slanted edge to the center too.', faces: ['50,11 77,38 77,89 23,89 23,76', planeNarrowLeft[1], planeRight[1]],
        from: [77,38], to: [50,49], guide: center, crease: [50,11,77,76], flap: planeNarrowRight },
      { say: 'Fold the left half over along the middle. Keep the folded corners inside.', faces: planeBody, from: [24,83], to: [76,83], crease: [50,11,50,89],
        flap: ['50,11 23,76 23,89 50,89','50,11 77,76 77,89 50,89'] },
      { say: 'Fold one wing down. Keep a narrow strip along the middle to hold.', faces: planeSide,
        from: [77,83], to: [29,83], crease: [53,18,53,89], flap: wing },
      { say: 'Turn it over. Fold the second wing to match the first.', faces: planeSide,
        from: [77,83], to: [29,83], crease: [53,18,53,89], flap: wing },
      { say: 'Spread the wings until they are level.', faces: ['50,17 61,43 69,80 50,83 31,80 39,43'],
        from: [65,70], to: [85,59], morph: ['50,17 61,43 69,80 50,83 31,80 39,43','50,17 69,43 88,77 50,83 12,77 31,43'] },
    ],
  },
  boat: {
    name: 'Paper boat', art: boat, verb: 'Sail', paper: 'rectangle', hue: 39,
    tip: 'Flatten the bottom and try floating it in a shallow tray.',
    folds: [
      { say: 'Stand the paper tall. Match the top edge to the bottom edge.', faces: sheet, from: [50,10], to: [50,90], crease: [30,50,70,50], flap: ['30,10 70,10 70,50 30,50','30,90 70,90 70,50 30,50'] },
      { say: 'Keep the closed edge at the top. Match the left and right edges.', faces: half, from: [30,50], to: [70,50], crease: [50,30,50,70], unfold: true, flap: ['30,30 50,30 50,70 30,70','70,30 50,30 50,70 70,70'] },
      { say: 'Fold the top-left corner to the center crease.', faces: half, from: [30,30], to: [50,50], guide: halfCenter, crease: [30,50,50,30], flap: ['30,30 50,30 30,50','50,50 50,30 30,50'] },
      { say: 'Fold the top-right corner in. Leave the strips loose.', faces: ['50,30 70,30 70,70 30,70 30,50',hat[1]], from: [70,30], to: [50,50], guide: halfCenter, crease: [50,30,70,50], flap: ['70,30 50,30 70,50','50,50 50,30 70,50'] },
      { say: 'Fold the front bottom strip up along the triangle.', faces: hat, from: [50,70], to: [50,30], crease: [30,50,70,50], flap: ['30,50 70,50 70,70 30,70','30,50 70,50 70,30 30,30'] },
      { say: 'Turn it over. Fold the other strip up to make a hat.', faces: hat, from: [50,70], to: [50,30], crease: [30,50,70,50], flap: ['30,50 70,50 70,70 30,70','30,50 70,50 70,30 30,30'] },
      { say: 'Open the hat from below. Bring its side corners together and flatten.', faces: hatUp, from: [34,60], to: [56,48], morph: ['50,30 71,56 65,65 35,65 29,56','50,23 70,50 50,77 43,67 30,50'] },
      { say: 'Fold the front bottom point up to the top point.', faces: diamond, from: [50,77], to: [50,23], crease: [30,50,70,50], flap: ['30,50 70,50 50,77','30,50 70,50 50,23'] },
      { say: 'Turn it over and fold the other bottom point up too.', faces: diamond, from: [50,77], to: [50,23], crease: [30,50,70,50], flap: ['30,50 70,50 50,77','30,50 70,50 50,23'] },
      { say: 'Open the triangle from below and squash it into a diamond.', faces: triangle, from: [31,68], to: [56,53], morph: ['50,24 72,70 50,70 28,70','50,27 65,50 50,73 35,50'] },
      { say: 'Pull the two top tips apart. Flatten the base so it can sit.', faces: smallDiamond, from: [50,28], to: [82,55], morph: ['50,27 65,50 50,73 35,50','50,27 92,52 73,78 29,78'] },
    ],
  },
  ...squareCrafts,
};

export function nextPaperCraft(crafts) {
  return Object.keys(paperCrafts).find(key => !crafts.includes(key));
}

let figureId = 0;
function paperArt(craft, content, className, viewBox = '0 0 100 100', isLesson = false) {
  const id = `hc-paper-${++figureId}`;
  const hue = craft.hue;
  const panels = isLesson ? [['#e1e5e9','#aab8c7'], ['#c6d0dc','#90a3b5'], ['#d7dfe4','#a7b4c3']] : [
    [`hsl(${hue} 64% 93%)`, `hsl(${hue} 37% 77%)`],
    [`hsl(${hue} 71% 80%)`, `hsl(${hue} 45% 59%)`],
    [`hsl(${hue} 53% 89%)`, `hsl(${hue} 37% 70%)`],
  ];
  return `<svg class="${className}" viewBox="${viewBox}" aria-hidden="true" fill="none" stroke="#6b594a" stroke-width=".52" stroke-linejoin="round">
    <defs>
      ${panels.map(([a,b], i) => `<linearGradient id="${id}-${i}" x2=".76" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}
      <filter id="${id}-grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="3" seed="12" result="grain"/>
        <feColorMatrix in="grain" type="saturate" values="0"/>
        <feComponentTransfer><feFuncA type="linear" slope=".28"/></feComponentTransfer>
        <feComposite in2="SourceGraphic" operator="in"/>
        <feBlend in2="SourceGraphic" mode="soft-light"/>
      </filter>
    </defs>
    ${content(id)}
  </svg>`;
}

function paperPanels(faces, id) {
  return faces.map((points, i) => `<polygon points="${points}" fill="url(#${id}-${i % 3})"/>`).join('');
}

export function paperFigure(craft, className = '') {
  const vertices = craft.art.join(' ').split(' ').map(pair => pair.split(',').map(Number));
  const x = vertices.map(point => point[0]);
  const y = vertices.map(point => point[1]);
  const viewBox = [Math.min(...x)-5, Math.min(...y)-5, Math.max(...x)-Math.min(...x)+10, Math.max(...y)-Math.min(...y)+10].join(' ');
  return paperArt(craft, id => `<g filter="url(#${id}-grain)">${paperPanels(craft.art, id)}</g>${craft.detail ?? ''}`, className, viewBox);
}

export function foldDiagram(fold, craft) {
  const [x,y] = fold.from;
  const [tx,ty] = fold.to;
  const [a,b,c,d] = fold.crease ?? [];
  return paperArt(craft, id => `
    <defs><mask id="${id}-reveal"><rect width="100" height="100" fill="white"/>
      <polygon class="hc-flap-cut" fill="black" stroke="none"/>
    </mask><marker id="${id}-arrow" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M1 1 5 3 1 5" fill="none" stroke="#17675f" stroke-width="1.1"/>
    </marker></defs>
    <g filter="url(#${id}-grain)">
      <g mask="url(#${id}-reveal)">${paperPanels(fold.faces, id)}</g>
      <polygon class="hc-fold-shadow" fill="#322618" stroke="none"/>
      <polygon class="hf-live-fold" fill="url(#${id}-1)"/>
    </g>
    <g class="hc-fold-guides">
      ${fold.guide ? `<path d="M${fold.guide[0]} ${fold.guide[1]} L${fold.guide[2]} ${fold.guide[3]}" stroke="#6b594a" opacity=".5"/>` : ''}
      ${fold.crease ? `<path d="M${a} ${b} L${c} ${d}" stroke="#8b573b" stroke-width=".8" stroke-dasharray="2.1 1.4"/>` : ''}
      <path d="M${x} ${y} Q${(x+tx)/2-3} ${(y+ty)/2-5} ${tx} ${ty}" stroke="#17675f" stroke-width="1" stroke-dasharray="2 1.5" marker-end="url(#${id}-arrow)"/>
      <circle cx="${tx}" cy="${ty}" r="3.05" stroke="#17675f" stroke-width=".8" fill="#fff9e3" fill-opacity=".8"/>
    </g>`, 'hf-fold-diagram', '0 0 100 100', true);
}
