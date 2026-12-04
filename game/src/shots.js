// BLEND!'s screenshot staging: ?shot=howto|play|solved|end (with &seed=N)
// puts the game into one fixed scene instead of running it, so a screenshot
// is a real render of the app's own code in a known state. The play and
// solved scenes are driven through the real typing and guessing; the end
// scene fills in a finished game's numbers directly.

import { BLENDS } from './config.js';
import { startGame, submitGuess, typeLetter } from './state.js';

function fixedRounds() {
  return [
    BLENDS.find((b) => b.blend === 'SMOG'),
    BLENDS.find((b) => b.blend === 'BRUNCH'),
    BLENDS.find((b) => b.blend === 'SPORK'),
    BLENDS.find((b) => b.blend === 'FRENEMY'),
    BLENDS.find((b) => b.blend === 'MOTEL'),
    BLENDS.find((b) => b.blend === 'HANGRY'),
    BLENDS.find((b) => b.blend === 'WEBINAR'),
    BLENDS.find((b) => b.blend === 'GINORMOUS'),
  ];
}

function openRound(game) {
  game.rounds = fixedRounds();
  startGame(game);
  game.current.secondsLeft = 32;
}

function typeWord(game, word) {
  for (const letter of word) typeLetter(game, letter);
}

export function stageShot(name, game) {
  if (name === 'howto') {
    return;
  }
  if (name === 'play') {
    openRound(game);
    typeWord(game, 'SMUG');
    submitGuess(game);
    typeWord(game, 'SM');
    game.current.message = '';
    return;
  }
  if (name === 'solved') {
    openRound(game);
    typeWord(game, 'SMUG');
    submitGuess(game);
    typeWord(game, 'SMOG');
    submitGuess(game);
    return;
  }
  if (name === 'end') {
    game.rounds = fixedRounds();
    game.roundIndex = game.rounds.length;
    game.screen = 'over';
    game.score = 740;
    game.streak = 0;
    game.bestStreak = 4;
    game.solvedCount = 6;
    game.results = [true, true, false, true, true, true, false, true];
    game.guessesUsed = 19;
    game.current = null;
    return;
  }
  return;
}
