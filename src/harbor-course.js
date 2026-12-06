const race = [
  [255,51,'current'],[470,32,'current'],[662,45,'rock'],[730,70,'current'],
  [890,66,'rock'],[1035,31,'current'],[1170,41,'rock'],[1280,61,'current'],
  [1450,50,'rock'],[1560,72,'current'],[1700,60,'rock'],[1830,39,'current'],
];
const glide = [
  [242,48,'hoop'],[455,37,'hoop'],[640,30,'thermal'],[744,29,'hoop'],
  [931,49,'hoop'],[1130,64,'hoop'],[1298,51,'thermal'],[1390,36,'hoop'],
  [1550,50,'hoop'],[1735,65,'landing'],
];
export const courses = {
  boat: { gates: race, length: 2025, start: 50, min: 23, max: 77, reach: 8.8 },
  plane: { gates: glide, length: 1775, start: 49, min: 20, max: 76, reach: 11, hoopReach: 7 },
};
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function newRun(kind) {
  return { kind, at: 0, axis: courses[kind].start, drift: 0, time: 0,
    rival: -42, burst: 0, slow: 0, gate: 0, hits: 0, finished: false };
}

export function stepCourse(run, dt, target) {
  if (run.finished) return [];
  const course = courses[run.kind];
  const boat = run.kind === 'boat';
  const previousAxis = run.axis;
  const previousAt = run.at;
  run.time += dt;
  const requested = clamp(target, course.min, course.max);
  const spring = (requested - run.axis) * (boat ? 8 : 10);
  run.drift += (spring - run.drift * (boat ? 5 : 4.5)) * dt;
  run.axis = clamp(run.axis + run.drift * dt, course.min, course.max);
  run.burst = Math.max(0, run.burst - dt);
  run.slow = Math.max(0, run.slow - dt);
  const speed = boat ? 97 + (run.burst ? 62 : 0) - (run.slow ? 48 : 0) : 104;
  run.at = Math.min(course.length, run.at + dt * speed);
  if (boat) run.rival += dt * (111 + 10 * Math.sin(run.time * .52));
  const events = [];
  while (run.gate < course.gates.length && course.gates[run.gate][0] <= run.at) {
    const [at,axis,type] = course.gates[run.gate];
    const fraction = clamp((at - previousAt) / (run.at - previousAt || 1), 0, 1);
    const crossingAxis = previousAxis + (run.axis - previousAxis) * fraction;
    const hit = Math.abs(axis - crossingAxis) <= (type === 'hoop' ? course.hoopReach : course.reach);
    if (type === 'rock' && hit) {
      run.slow = 1.12;
      run.burst = 0;
      events.push('bump');
    } else if (type === 'current' && hit) {
      run.burst = 1.62;
      run.hits++;
      events.push('boost');
    } else if (type === 'thermal' && hit) {
      run.drift -= 13;
      run.burst = .8;
      events.push('lift');
    } else if (type === 'hoop' || type === 'landing') {
      if (hit) run.hits++;
      events.push(hit ? type : 'miss');
    }
    run.gate++;
  }
  run.finished = run.at >= course.length;
  return events;
}
