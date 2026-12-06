import { foldDiagram, nextPaperCraft, paperCrafts, paperFigure } from './paper-folds.js';
import { bindPaperFold } from './origami-motion.js';
import { at, harborBackdrop, mark } from './harbor-view.js';

const workbench = () => harborBackdrop('harbor-overhead-planting.webp');
function craftControl(key, label, x, y, size = 7) {
  return `<button class="hb-place hb-key hb-forward" style="${at(x,y,size)}" data-hb="${key}" aria-label="${label}">${mark('arrow')}</button>`;
}

export function craftScene(state) {
  const kind = state.craftKind;
  const craft = paperCrafts[kind];
  if (!craft) {
    const available = nextPaperCraft(state.crafts);
    const atMill = state.phase === 'factory';
    const choices = Object.entries(paperCrafts).map(([key, item]) => {
      const unlocked = state.crafts.includes(key);
      const firstFairChoice = state.litterVersion === 4 && !state.crafts.length && (key === 'plane' || key === 'boat');
      const fresh = atMill && (key === available || firstFairChoice);
      return `<button data-hb="craft-pick-${key}" ${unlocked || fresh ? '' : 'disabled'}>
        ${paperFigure(item)}<strong>${item.name}</strong><span>${fresh ? 'New sheet' : unlocked ? 'Fold again' : `${item.folds.length} folds`}</span></button>`;
    }).join('');
    const note = available && !atMill ? `Make another sheet at the mill to unlock the ${paperCrafts[available].name.toLowerCase()}.` : atMill && !state.crafts.length ? 'Make a plane to fly or a boat to race.' : 'Pick a model to fold.';
    return [`${workbench()}<section class="hc-book" aria-label="Paper craft book"><h2>Paper craft book</h2>
      <div>${choices}</div><p>${note}</p>
      ${available && !atMill ? '<button class="hc-book-make" data-hb="craft-make-sheet">Make another sheet</button>' : ''}</section>
      ${atMill ? '' : craftControl('craft-done','Return to the garden',91,85)}`,
    'Choose a craft to fold. You can replay your crafts from the garden.'];
  }
  const fold = craft.folds[state.craftStep];
  if (!fold) {
    return [`${workbench()}<div class="hc-result">${paperFigure(craft)}</div>
      <div class="hf-caption hc-fold-caption">${craft.tip}</div>
      <div class="hc-result-actions"><button data-hb="craft-retry">Fold again</button><button data-hb="craft-play">${craft.verb ? `${craft.verb} it` : 'Play with it'}</button></div>
      ${state.phase === 'craftbook' ? craftControl('craft-done','Return to the garden',91,85) : ''}`, `Your ${craft.name.toLowerCase()} is ready.`];
  }
  const [x,y] = fold.from;
  return [`${workbench()}<div class="hc-fold-title"><strong>${craft.name} · ${state.craftStep+1}/${craft.folds.length}</strong><small>One ${craft.paper === 'square' ? 'square sheet · 15 × 15 cm' : 'rectangular sheet · A4 or Letter'}</small></div>
    <button type="button" class="hc-watch" data-watch-fold>Watch fold</button>
    <div class="hc-sheet" data-craft-fold>
      ${foldDiagram(fold, craft)}
      <button data-hb="craft-fold" class="hc-fold-grip" style="left:${x}%;top:${y}%" aria-label="${fold.say}"></button>
    </div>
    ${state.craftStep > 0 ? '<button class="hc-back" data-hb="craft-back" aria-label="Previous fold">‹</button>' : ''}
    <div class="hf-caption hc-fold-caption">${fold.say}</div>`, fold.say];
}

export function bindCraft(scene, state, next, cue) {
  const board = scene.querySelector('[data-craft-fold]');
  if (board) bindPaperFold(board, paperCrafts[state.craftKind].folds[state.craftStep], next, cue);
}
