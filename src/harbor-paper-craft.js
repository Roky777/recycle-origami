import { foldDiagram, nextPaperCraft, paperCrafts, paperFigure } from './paper-folds.js';
import { bindPaperFold } from './origami-motion.js';
import { harborBackdrop, uiIcon } from './harbor-view.js';

const workbench = () => harborBackdrop('harbor-overhead-planting.webp');
function lessonButton(key, label, classes = '', icon = '', showLabel = false) {
  return `<button type="button" data-hb="${key}" class="${classes}" aria-label="${label}">${icon ? uiIcon(icon) : ''}${!icon || showLabel ? label : ''}</button>`;
}

function paperSupply(craft) {
  return craft.paper === 'square' ? 'One square sheet of paper.' : 'One rectangular sheet, like printer paper.';
}

function lessonHint(fold) {
  if (fold.unfold) return 'Press along the dotted line. Open the paper again.';
  if (fold.say.startsWith('Turn it over')) return 'Turn your paper over first. Copy the picture before folding.';
  if (fold.morph) return 'Watch how the shape opens. Then try it slowly on your paper.';
  return 'Match the dot to the ring. Press down along the dotted line.';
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
        ${paperFigure(item)}<strong>${item.name}</strong>${uiIcon(fresh || unlocked ? 'play' : 'lock')}</button>`;
    }).join('');
    const note = available && !atMill ? `Make another sheet at the mill to unlock the ${paperCrafts[available].name.toLowerCase()}.` : atMill && !state.crafts.length ? 'Make a plane to fly or a boat to race.' : 'Pick a model to fold.';
    return [`${workbench()}<section class="hc-book" aria-label="Paper craft book"><h2>Crafts</h2>
      <div>${choices}</div>
      ${available && !atMill ? '<button class="hc-book-make" data-hb="craft-make-sheet">Make paper</button>' : ''}</section>
      ${atMill ? '' : lessonButton('craft-done','Back to the fair','hc-book-back','back')}`,
    note];
  }
  const fold = craft.folds[state.craftStep];
  const onPaper = state.craftLesson === 'table';
  if (fold && !state.craftLesson) {
    return [`${workbench()}<section class="hc-lesson-start" aria-label="Get your paper ready">
      <div class="hc-prepare-picture" aria-hidden="true"><i class="hc-real-sheet ${craft.paper}"></i>${uiIcon('arrow')}${paperFigure(craft)}</div>
      <h2>${craft.name}</h2>
      <div class="hc-prep-choices">${lessonButton('craft-table','Real paper','hc-primary','paper',true)}${lessonButton('craft-screen','On screen','','device',true)}</div>
      ${lessonButton('craft-choose','Choose a different craft','hc-text-button','back')}
    </section>`, `Let’s make a ${craft.name.toLowerCase()}. ${paperSupply(craft)} Put it flat on a table, then tap Real paper. Or tap On screen to practice now.` ];
  }
  if (!fold) {
    return [`${workbench()}<div class="hc-result">${paperFigure(craft)}</div>
      <div class="hc-result-actions">${lessonButton('craft-retry', onPaper ? 'Again' : 'Real paper')}${lessonButton('craft-play', craft.verb ?? 'Play', 'hc-primary')}</div>
      ${state.phase === 'craftbook' ? lessonButton('craft-done','Back to the fair','hc-book-back','back') : ''}`, `Your ${craft.name.toLowerCase()} is ready. ${craft.tip}`];
  }
  const [x,y] = fold.from;
  return [`${workbench()}<section class="hc-lesson">
    <div class="hc-sheet ${onPaper ? 'hc-paper-along' : ''}" data-craft-fold>
      ${foldDiagram(fold, craft)}
      ${onPaper ? '' : `<button data-hb="craft-fold" class="hc-fold-grip" style="left:${x}%;top:${y}%" aria-label="Move the highlighted part"></button>`}
    </div>
    <div class="hc-lesson-panel">
      <header>
        <div><strong>${craft.name}</strong><span aria-label="Step ${state.craftStep+1} of ${craft.folds.length}">${state.craftStep+1} / ${craft.folds.length}</span></div>
        <progress aria-label="Folding progress" value="${state.craftStep}" max="${craft.folds.length}"></progress>
      </header>
      <button type="button" data-watch-fold aria-label="Watch this fold">${uiIcon('play')} Watch</button>
      ${onPaper ? lessonButton('craft-confirm','I did this fold','hc-primary','check') :
        '<button type="button" class="hc-primary" data-auto-fold aria-label="Fold it for me">Fold</button>'}
      <div class="hc-lesson-nav">
        ${state.craftStep ? lessonButton('craft-back','Back one step','','back') : lessonButton('craft-choose','Choose a craft','','back')}
      </div>
    </div>
  </section>`, `${fold.say} ${onPaper ? lessonHint(fold) : 'Move the dot to the ring.'}`];
}

export function bindCraft(scene, state, next, cue) {
  const board = scene.querySelector('[data-craft-fold]');
  if (board) bindPaperFold(board, paperCrafts[state.craftKind].folds[state.craftStep], next, cue);
}
