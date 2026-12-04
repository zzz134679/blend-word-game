// BLEND!'s input: the physical keyboard and the on-screen keys, both feeding
// the same three actions — type a letter, erase one, submit the guess.
// Buttons also start the game, move to the next blend and play again.

export function wireInput(game, ui, hooks) {
  const { startButton, nextButton, againButton, keyboard } = ui;

  function act(action) {
    if (action === 'enter') {
      if (game.screen === 'howto') hooks.start();
      else if (game.screen === 'round') hooks.next();
      else if (game.screen === 'over') hooks.again();
      else hooks.submit();
    } else if (action === 'backspace') {
      hooks.erase();
    } else {
      hooks.type(action);
    }
  }

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (/^[a-zA-Z]$/.test(event.key)) {
      act(event.key.toUpperCase());
      event.preventDefault();
    } else if (event.key === 'Enter') {
      act('enter');
      event.preventDefault();
    } else if (event.key === 'Backspace') {
      act('backspace');
      event.preventDefault();
    }
  });

  keyboard.addEventListener('click', (event) => {
    const key = event.target.closest('[data-letter], [data-action]');
    if (!key) return;
    if (key.dataset.letter) act(key.dataset.letter);
    else act(key.dataset.action);
  });

  startButton.addEventListener('click', () => hooks.start());
  nextButton.addEventListener('click', () => hooks.next());
  againButton.addEventListener('click', () => hooks.again());
}
