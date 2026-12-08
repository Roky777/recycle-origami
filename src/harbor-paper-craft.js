import { foldDiagram, nextPaperCraft, paperCrafts, paperFigure } from './paper-folds.js';
import { bindPaperFold } from './origami-motion.js';
import { harborBackdrop, picture, uiIcon } from './harbor-view.js';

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
    const card = (key, hero = false) => {
      const item = paperCrafts[key];
      const unlocked = state.crafts.includes(key);
      const firstFairChoice = atMill && !state.crafts.length && (key === 'plane' || key === 'boat');
      const fresh = atMill && (key === available || firstFairChoice);
      const enabled = unlocked || fresh;
      const names = { plane:'Plane', boat:'Boat', tulip:'Flower', dog:'Puppy', cup:'Cup', bookmark:'Bookmark' };
      return `<button type="button" class="hc-craft-card ${hero ? 'hc-craft-hero' : 'hc-craft-small'}" data-hb="craft-pick-${key}" aria-label="${enabled ? 'Make' : 'Locked'} ${item.name.toLowerCase()}" ${enabled ? '' : 'disabled'}>
        ${hero ? picture(`harbor-welcome-${key}.png`, 'hc-craft-preview') : paperFigure(item)}<span class="hc-craft-card-label"><strong>${names[key]}</strong>
        <span class="hc-craft-play">${uiIcon(enabled ? 'play' : 'lock')}${hero ? `<span>${key === 'plane' ? 'Fly' : 'Race'}</span>` : ''}</span></span></button>`;
    };
    const note = available && !atMill ? `Make another sheet at the mill to unlock the ${paperCrafts[available].name.toLowerCase()}.` : atMill && !state.crafts.length ? 'Your recycled paper is ready. Choose a plane to fly or a boat to race.' : 'Pick a model to fold.';
    return [`${workbench()}<section class="hc-book hc-craft-menu" aria-label="Paper craft book">
      <header class="hc-craft-menu-header"><span class="hc-menu-sheet" aria-hidden="true">${uiIcon('paper')}</span><h2>Fold & play</h2></header>
      <div class="hc-craft-featured">${card('plane',true)}${card('boat',true)}</div>
      <div class="hc-craft-extras" aria-label="More paper crafts">${['tulip','dog','cup','bookmark'].map(key => card(key)).join('')}</div>
      ${available && !atMill ? `<button type="button" class="hc-book-make" data-hb="craft-make-sheet">${uiIcon('paper')} Make paper</button>` : ''}</section>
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
