// These coordinates identify the rose on the square overhead can sprite.
export const overheadCan = 'harbor-overhead-can.png';
export const waterNozzle = '<i class="hw-nozzle" aria-hidden="true"></i>';

export function positionWater(surface, tool) {
  const area = surface.getBoundingClientRect();
  const nozzle = tool.querySelector('.hw-nozzle').getBoundingClientRect();
  const x = nozzle.left + nozzle.width / 2 - area.left;
  const y = nozzle.top + nozzle.height / 2 - area.top;
  const dx = -area.height * .03;
  const dy = area.height * .115;
  surface.style.setProperty('--water-x', `${x}px`);
  surface.style.setProperty('--water-y', `${y}px`);
  surface.style.setProperty('--water-length', `${Math.hypot(dx, dy)}px`);
  surface.style.setProperty('--water-turn', `${Math.atan2(-dx, dy)}rad`);
  return { x: (x + dx) / area.width * 100, y: (y + dy) / area.height * 100,
    clientX: area.left + x + dx, clientY: area.top + y + dy };
}
