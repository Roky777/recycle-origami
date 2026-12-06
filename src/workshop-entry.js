try {
  await import('./harbor-game.js');
} catch (error) {
  const welcome = document.querySelector('.hb-welcome');
  if (welcome) {
    welcome.querySelector('.hw-loading').hidden = true;
    const retry = welcome.querySelector('[data-welcome-retry]');
    retry.hidden = false;
    retry.addEventListener('click', () => location.reload());
  }
  console.error(error);
}
