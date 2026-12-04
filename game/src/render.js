// BLEND!'s renderer: the DOM the player sees. One column, big letters, no
// canvas: every screen is plain HTML, so it stays readable when a screenshot
// is shrunk. The renderer only paints; the state module owns the rules.

import { GUESSES_PER_ROUND, ROUND_SECONDS } from './config.js';
import { HIT, MISS, NEAR, bestMark } from './feedback.js';
import { roundBlend } from './state.js';

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function tile(letter, mark) {
  const node = el('span', 'tile' + (mark ? ` ${mark}` : ''));
  node.textContent = letter || '';
  return node;
}

export function createRenderer(root) {
  // ---- static skeleton -------------------------------------------------
  const app = el('div', 'app');
  root.appendChild(app);

  const topbar = el('header', 'topbar');
  const logo = el('div', 'logo', 'BLEND!');
  const tagline = el('div', 'tagline', 'two words in, one word out');
  const roundChip = el('div', 'chip round-chip');
  const scoreChip = el('div', 'chip score-chip');
  const streakChip = el('div', 'chip streak-chip');
  topbar.append(logo, tagline, roundChip, scoreChip, streakChip);
  app.appendChild(topbar);

  const timer = el('div', 'timer');
  const timerFill = el('div', 'timer-fill');
  timer.appendChild(timerFill);
  app.appendChild(timer);

  const screens = {};
  for (const name of ['howto', 'play', 'round', 'over']) {
    const section = el('section', `screen screen-${name}`);
    section.hidden = true;
    screens[name] = section;
    app.appendChild(section);
  }

  // ---- how-to screen ----------------------------------------------------
  const howto = screens.howto;
  howto.appendChild(el('h1', 'howto-title', 'BLEND!'));
  howto.appendChild(el('p', 'howto-sub', 'Two words walk in. One word walks out.'));
  const steps = el('ol', 'howto-steps');
  const stepTexts = [
    'Read the two ingredients and the clue. They melt into one word — a portmanteau.',
    'Type the blend. Green means the right letter in the right place, amber means the letter is in the blend somewhere else, grey means it is not in it.',
    'Four guesses, 45 seconds a round, eight rounds a game. Solve fast and keep the streak alive for bonus points.',
  ];
  for (const text of stepTexts) steps.appendChild(el('li', null, text));
  howto.appendChild(steps);
  const example = el('div', 'example');
  example.appendChild(el('div', 'example-label', 'How it works'));
  const exWords = el('div', 'example-words');
  const exA = el('span', 'word-card', 'SMOKE');
  const exPlus = el('span', 'example-plus', '+');
  const exB = el('span', 'word-card', 'FOG');
  const exArrow = el('span', 'example-arrow', '→');
  const exOut = el('span', 'word-card word-out', 'SMOG');
  exWords.append(exA, exPlus, exB, exArrow, exOut);
  example.appendChild(exWords);
  example.appendChild(el('p', 'example-note', 'SMOKE and FOG melt together on their shared O — hazy air over a city.'));
  howto.appendChild(example);
  const controls = el('p', 'controls', 'Type letters · Enter checks your guess · Backspace erases · Mouse works too: tap the keys below.');
  howto.appendChild(controls);
  const startButton = el('button', 'big-button', 'Start blending');
  startButton.type = 'button';
  howto.appendChild(startButton);

  // ---- play screen -------------------------------------------------------
  const play = screens.play;
  const ingredients = el('div', 'ingredients');
  const cardA = el('div', 'word-card word-a');
  const plus = el('div', 'plus', '+');
  const cardB = el('div', 'word-card word-b');
  ingredients.append(cardA, plus, cardB);
  play.appendChild(ingredients);
  const weld = el('p', 'weld');
  play.appendChild(weld);
  const clue = el('p', 'clue');
  play.appendChild(clue);
  const board = el('div', 'board');
  play.appendChild(board);
  const message = el('p', 'message');
  message.setAttribute('aria-live', 'polite');
  play.appendChild(message);
  const keyboard = el('div', 'keyboard');
  play.appendChild(keyboard);

  // ---- round screen ------------------------------------------------------
  const round = screens.round;
  const roundTitle = el('h2', 'round-title');
  const roundBlendLine = el('p', 'round-blend');
  const roundPoints = el('p', 'round-points');
  const roundStreak = el('p', 'round-streak');
  const roundBoard = el('div', 'board');
  const nextButton = el('button', 'big-button', 'Next blend');
  nextButton.type = 'button';
  round.append(roundTitle, roundBlendLine, roundPoints, roundStreak, roundBoard, nextButton);

  // ---- game-over screen ---------------------------------------------------
  const over = screens.over;
  const overTitle = el('h2', 'over-title', 'Game over');
  const overScore = el('p', 'over-score');
  const overStats = el('p', 'over-stats');
  const overList = el('ol', 'over-list');
  const againButton = el('button', 'big-button', 'Play again');
  againButton.type = 'button';
  over.append(overTitle, overScore, overStats, overList, againButton);

  // ---- keyboard ------------------------------------------------------------
  const keyNodes = new Map();
  for (const row of KEY_ROWS) {
    const rowNode = el('div', 'key-row');
    for (const letter of row) {
      const key = el('button', 'key', letter);
      key.type = 'button';
      key.dataset.letter = letter;
      keyNodes.set(letter, key);
      rowNode.appendChild(key);
    }
    keyboard.appendChild(rowNode);
  }
  const actionRow = el('div', 'key-row');
  const enterKey = el('button', 'key key-wide', 'ENTER');
  enterKey.type = 'button';
  enterKey.dataset.action = 'enter';
  const backKey = el('button', 'key key-wide', '⌫');
  backKey.type = 'button';
  backKey.dataset.action = 'backspace';
  actionRow.append(enterKey, backKey);
  keyboard.appendChild(actionRow);

  // ---- painting --------------------------------------------------------------
  function paintKeyboard(game) {
    const marks = new Map();
    for (const roundState of game.current ? game.current.guesses : []) {
      for (let i = 0; i < roundState.word.length; i += 1) {
        const letter = roundState.word[i];
        const list = marks.get(letter) ?? [];
        list.push(roundState.marks[i]);
        marks.set(letter, list);
      }
    }
    for (const [letter, key] of keyNodes) {
      const mark = marks.has(letter) ? bestMark(marks.get(letter)) : null;
      key.classList.toggle(HIT, mark === HIT);
      key.classList.toggle(NEAR, mark === NEAR);
      key.classList.toggle(MISS, mark === MISS);
    }
  }

  function paintBoard(game, into) {
    into.replaceChildren();
    const blend = roundBlend(game);
    const length = blend.blend.length;
    const rows = [];
    for (let i = 0; i < GUESSES_PER_ROUND; i += 1) rows.push(null);
    game.current.guesses.forEach((guess, i) => { rows[i] = guess; });
    const currentRow = game.current.guesses.length;
    for (let r = 0; r < GUESSES_PER_ROUND; r += 1) {
      const rowNode = el('div', 'guess-row');
      const past = rows[r];
      for (let c = 0; c < length; c += 1) {
        if (past) rowNode.appendChild(tile(past.word[c], past.marks[c]));
        else if (r === currentRow && game.screen === 'play') rowNode.appendChild(tile(game.current.guess[c] ?? '', 'typing'));
        else rowNode.appendChild(tile('', ''));
      }
      into.appendChild(rowNode);
    }
  }

  function paintPlay(game) {
    const blend = roundBlend(game);
    cardA.textContent = blend.a;
    cardB.textContent = blend.b;
    weld.textContent = blend.weld
      ? `They melt together on: ${blend.weld}`
      : 'Clean splice — no shared letters at the join.';
    clue.textContent = `“${blend.clue}”`;
    message.textContent = game.current.message;
    paintBoard(game, board);
    paintKeyboard(game);
  }

  function paintRound(game) {
    const blend = roundBlend(game);
    const roundState = game.current;
    if (roundState.solved) {
      roundTitle.textContent = 'Blended!';
      roundBlendLine.textContent = `${blend.a} + ${blend.b} = ${blend.blend} — ${blend.clue}.`;
      roundPoints.textContent = `+${game.lastGain} points`;
      roundStreak.textContent = game.streak > 1 ? `Streak ×${game.streak} — keep it alive!` : 'First of the streak — solve the next one fast.';
    } else {
      roundTitle.textContent = 'The blend got away';
      roundBlendLine.textContent = `${blend.a} + ${blend.b} = ${blend.blend} — ${blend.clue}.`;
      roundPoints.textContent = 'No points this round.';
      roundStreak.textContent = 'Streak reset. The next blend is a fresh start.';
    }
    nextButton.textContent = game.roundIndex + 1 >= game.rounds.length ? 'See my score' : 'Next blend';
    paintBoard(game, roundBoard);
  }

  function paintOver(game, best) {
    overScore.textContent = `Final score: ${game.score}`;
    overStats.textContent = `${game.solvedCount} of ${game.rounds.length} blends solved · best streak ${game.bestStreak} · ${game.guessesUsed} guesses · best score ${best}`;
    overList.replaceChildren();
    for (let i = 0; i < game.rounds.length; i += 1) {
      const blend = game.rounds[i];
      const item = el('li', null, `${blend.a} + ${blend.b} = ${blend.blend}`);
      item.classList.add(game.results[i] ? 'solved' : 'missed');
      overList.appendChild(item);
    }
  }

  function paintTopbar(game) {
    roundChip.textContent = `Round ${Math.min(game.roundIndex + 1, game.rounds.length)} / ${game.rounds.length}`;
    scoreChip.textContent = `Score ${game.score}`;
    streakChip.textContent = game.streak > 0 ? `Streak ×${game.streak}` : 'No streak yet';
    const seconds = game.current ? game.current.secondsLeft : ROUND_SECONDS;
    const fraction = Math.max(0, seconds / ROUND_SECONDS);
    timerFill.style.width = `${fraction * 100}%`;
    timerFill.classList.toggle('low', seconds <= 10);
  }

  function render(game, best) {
    for (const [name, section] of Object.entries(screens)) section.hidden = name !== game.screen;
    paintTopbar(game);
    if (game.screen === 'play') paintPlay(game);
    else if (game.screen === 'round') paintRound(game);
    else if (game.screen === 'over') paintOver(game, best);
  }

  return {
    render,
    startButton,
    nextButton,
    againButton,
    keyboard,
  };
}
