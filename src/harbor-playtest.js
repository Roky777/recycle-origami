import { areas, fairOrder, missionArea, missionLoad, newMission, routes } from './harbor-missions.js';
import { paperCrafts } from './paper-folds.js';

const patrols = areas.map((area, index) => ({ ...area, index, route: missionArea(newMission(), index).route }));
const orderedPatrols = fairOrder.map(index => patrols[index]);
const paperArea = patrols.find(({ route }) => route === 'paper').index;
const craftStep = routes.paper.steps.findIndex(({ action }) => action === 'craft');

const destinations = {
  'Patrol': [
    ['Opening · Save the Craft Fair', { phase: 'case', area: fairOrder[0] }],
    ...orderedPatrols.flatMap(({ name, index: area }) => [
      [`${name} · Litter hunt`, { phase: 'clean', area }],
      [`${name} · Sorting`, { phase: 'sort', area }],
      [`${name} · Last item to sort`, { phase: 'sort', area, lastItem: true }],
      [`${name} · Ferry boarding`, { phase: 'dock', area }],
    ]),
  ],
  ...Object.fromEntries(patrols.map(({ route, index: area }) => [
    routes[route].name,
    [
      ['Arrival and first task', { phase: 'factory', area, intro: true }],
      ...routes[route].steps.map(({ label }, step) => [label, { phase: 'factory', area, step }]),
      ['Play with the finished craft', { phase: 'market', area }],
    ],
  ])),
  'Paper crafts': [
    ...Object.entries(paperCrafts).flatMap(([craftKind, craft]) => {
      const destination = { phase: 'factory', area: paperArea, step: craftStep, craftKind };
      return [
        ...craft.folds.map((_, index) => [
          `${craft.name} · Fold ${index + 1}`, { ...destination, craftStep: index },
        ]),
        [`${craft.name} · Finished model`, { ...destination, craftStep: craft.folds.length }],
        [`${craft.name} · Play game`, { ...destination, craftStep: craft.folds.length, play: true }],
      ];
    }),
    ['Craft book with all crafts unlocked', { phase: 'craftbook' }],
  ],
  'Workshop': [
    ['Ranger workshop · First project complete', { phase: 'build' }],
    ['Restored garden', { phase: 'festival' }],
  ],
};

function createScenario(destination) {
  const {
    phase, area = 0, step = 0, craftKind = null, craftStep = 0,
    intro = false, lastItem = false, play = false,
  } = destination;
  const later = phase === 'festival' || phase === 'craftbook';
  const crafts = later || play ? Object.keys(paperCrafts) : craftKind === 'boat' ? ['plane'] : [];
  const state = newMission({}, false, { crafts });
  Object.assign(state, { phase, area, step, craftKind, craftStep, craftLesson: craftKind ? 'screen' : null });
  if (!['case', 'clean'].includes(phase)) {
    const current = missionArea(state);
    state.picked = current.pieces.map((_, index) => index);
    state.sorted = phase === 'sort' ? (lastItem ? missionLoad(state).length - 1 : 0) : missionLoad(state).length;
    state.route = current.route;
    state.paid = orderedPatrols.slice(0, fairOrder.indexOf(area)).map(({ route }) => route);
    if (phase === 'build') state.paid.push(state.route);
    if (later) state.paid = patrols.map(({ route }) => route);
    state.built = Object.fromEntries(state.paid.map(route => [route, 0]));
    if (phase === 'market') state.step = routes[state.route].steps.length;
  }
  return { state, intro, play };
}

export function installPlaytest(stage, { jump, resume }) {
  const params = new URLSearchParams(location.search);
  const enabledByLink = params.get('debug') === '1';
  if (!enabledByLink && !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) return;

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'hb-test-trigger';
  trigger.textContent = 'Debug';
  trigger.setAttribute('aria-haspopup', 'dialog');

  const dialog = document.createElement('dialog');
  dialog.className = 'hb-test-dialog';
  dialog.setAttribute('aria-labelledby', 'hb-test-title');
  dialog.innerHTML = `
    <header><h2 id="hb-test-title">Playtest</h2><button type="button" data-close aria-label="Close debug menu">×</button></header>
    <p>Jump to a fresh test run. Your regular save stays separate.</p>
    <form>
      <label for="hb-test-destination">Start at</label>
      <select id="hb-test-destination" autofocus></select>
      <div class="hb-test-actions">
        <button type="submit">Jump to scene</button>
        <button type="button" data-resume hidden>Resume my game</button>
      </div>
    </form>
    <p class="hb-test-status" role="status"></p>`;

  const select = dialog.querySelector('select');
  const options = [];
  for (const [label, entries] of Object.entries(destinations)) {
    const group = document.createElement('optgroup');
    group.label = label;
    for (const [name, destination] of entries) {
      group.append(new Option(name, options.length));
      options.push(destination);
    }
    select.append(group);
  }

  const status = dialog.querySelector('[role=status]');
  const resumeButton = dialog.querySelector('[data-resume]');
  const open = () => {
    status.textContent = '';
    dialog.showModal();
  };
  trigger.addEventListener('click', open);
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    if (!jump(createScenario(options[Number(select.value)]))) {
      status.textContent = 'Let the current animation finish, then try again.';
      return;
    }
    trigger.textContent = 'Debug · Testing';
    resumeButton.hidden = false;
    dialog.close();
  });
  resumeButton.addEventListener('click', () => {
    if (!resume()) {
      status.textContent = 'Let the current animation finish, then try again.';
      return;
    }
    trigger.textContent = 'Debug';
    resumeButton.hidden = true;
    dialog.close();
  });
  stage.append(trigger, dialog);
  if (enabledByLink) open();
}
