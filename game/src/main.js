// BLEND!'s boot: read ?shot= and ?seed=, build the game, wire the input,
// run the round clock, and keep the best score in local storage.
//
// ?seed=N fixes the blend order. ?shot=howto|play|solved|end (with &seed=N)
// stages that scene instead of running the game, paints it and sets
// window.__shotReady for a screenshot.

import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { createGame, eraseLetter, nextRound, playAgain, startGame, submitGuess, tick, typeLetter } from './state.js';
import { createRenderer } from './render.js';
import { wireInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const root = document.getElementById('root');
const status = document.getElementById('status');
const game = createGame(createRandom(seed));
const ui = createRenderer(root);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

let best = readBest();

function announce(message) {
  status.textContent = message;
}

function paint() {
  ui.render(game, best);
}

function finishGame() {
  if (game.score > best) {
    best = game.score;
    saveBest(best);
  }
  announce(`Game over. Score ${game.score}. Best ${best}.`);
}

const hooks = {
  start() {
    startGame(game);
    announce('Playing. Blend the two words into one.');
    paint();
  },
  next() {
    const over = nextRound(game);
    if (over) finishGame();
    else announce('Next blend.');
    paint();
  },
  again() {
    playAgain(game, createRandom(Math.floor(Math.random() * 4294967296)));
    announce('Playing. Blend the two words into one.');
    paint();
  },
  type(letter) {
    typeLetter(game, letter);
    paint();
  },
  erase() {
    eraseLetter(game);
    paint();
  },
  submit() {
    const result = submitGuess(game);
    if (result === 'solved') announce(`Blended! +${game.lastGain} points.`);
    else if (result === 'failed') announce('Out of guesses. The blend got away.');
    paint();
  },
};

wireInput(game, ui, hooks);

// The clock: one second at a time, paused while the tab is hidden so a
// round never runs out unseen.
window.setInterval(() => {
  if (document.hidden) return;
  if (tick(game) === 'timeout') announce('Time is up. The blend got away.');
  paint();
}, 1000);

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && game.screen === 'play') paint();
});

if (shot) {
  stageShot(shot, game);
  best = Math.max(best, game.score);
  paint();
  requestAnimationFrame(() => {
    window.__shotReady = true;
  });
} else {
  announce('BLEND! Two words in, one word out. Press Start to play.');
  paint();
}
