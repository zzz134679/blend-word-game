// BLEND!'s state: the rounds, the score and the streak, with no DOM in it.
// Screens: 'howto' (the rules), 'play' (a round in progress), 'round' (the
// round just ended), 'over' (the game is done). A round is solved by typing
// the blend; each guess is marked hit / near / miss, and the round ends
// solved, out of guesses, or out of time.

import {
  BLENDS,
  GUESSES_PER_ROUND,
  POINTS_SOLVED,
  POINTS_STREAK_STEP,
  POINTS_TIME_BONUS_MAX,
  ROUNDS_PER_GAME,
  ROUND_SECONDS,
} from './config.js';
import { draw } from './random.js';
import { scoreGuess } from './feedback.js';

export function createGame(random) {
  return {
    rounds: draw(BLENDS, ROUNDS_PER_GAME, random),
    roundIndex: 0,
    screen: 'howto',
    current: null,
    score: 0,
    streak: 0,
    bestStreak: 0,
    solvedCount: 0,
    results: [],
    guessesUsed: 0,
    lastGain: 0,
    lastResult: null,
  };
}

export function roundBlend(game) {
  return game.rounds[game.roundIndex];
}

export function startRound(game) {
  game.current = {
    guess: '',
    guesses: [],
    solved: false,
    failed: false,
    secondsLeft: ROUND_SECONDS,
    message: '',
  };
  game.screen = 'play';
  game.lastResult = null;
}

export function startGame(game) {
  game.roundIndex = 0;
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.solvedCount = 0;
  game.results = [];
  game.guessesUsed = 0;
  game.lastGain = 0;
  startRound(game);
}

function timeBonus(secondsLeft) {
  return Math.round((secondsLeft / ROUND_SECONDS) * POINTS_TIME_BONUS_MAX);
}

function endRound(game, solved) {
  const round = game.current;
  round.solved = solved;
  round.failed = !solved;
  game.results[game.roundIndex] = solved;
  if (solved) {
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    game.solvedCount += 1;
    game.lastGain = POINTS_SOLVED + timeBonus(round.secondsLeft) + POINTS_STREAK_STEP * (game.streak - 1);
    game.score += game.lastGain;
  } else {
    game.streak = 0;
    game.lastGain = 0;
  }
  game.screen = 'round';
  game.lastResult = solved ? 'solved' : 'failed';
}

export function typeLetter(game, letter) {
  const round = game.current;
  if (!round || game.screen !== 'play' || round.solved || round.failed) return;
  const answer = roundBlend(game).blend;
  if (round.guess.length < answer.length && /^[A-Z]$/.test(letter)) {
    round.guess += letter;
    round.message = '';
  }
}

export function eraseLetter(game) {
  const round = game.current;
  if (!round || game.screen !== 'play') return;
  round.guess = round.guess.slice(0, -1);
  round.message = '';
}

/** Submit the typed word. Returns 'solved', 'wrong', 'failed' or 'short'. */
export function submitGuess(game) {
  const round = game.current;
  if (!round || game.screen !== 'play' || round.solved || round.failed) return 'short';
  const answer = roundBlend(game).blend;
  if (round.guess.length !== answer.length) {
    round.message = `The blend is ${answer.length} letters long.`;
    return 'short';
  }
  const guess = round.guess;
  game.guessesUsed += 1;
  const marks = scoreGuess(answer, guess);
  round.guesses.push({ word: guess, marks });
  round.guess = '';
  if (guess === answer) {
    endRound(game, true);
    return 'solved';
  }
  if (round.guesses.length >= GUESSES_PER_ROUND) {
    endRound(game, false);
    return 'failed';
  }
  round.message = 'Not the blend — try again.';
  return 'wrong';
}

/** One second of the round clock. Returns 'timeout' when time runs out. */
export function tick(game) {
  const round = game.current;
  if (!round || game.screen !== 'play' || round.solved || round.failed) return null;
  round.secondsLeft -= 1;
  if (round.secondsLeft <= 0) {
    round.secondsLeft = 0;
    endRound(game, false);
    return 'timeout';
  }
  return null;
}

/** Move on from a finished round. Returns true when the game is over. */
export function nextRound(game) {
  if (game.screen !== 'round') return false;
  game.roundIndex += 1;
  if (game.roundIndex >= game.rounds.length) {
    game.screen = 'over';
    return true;
  }
  startRound(game);
  return false;
}

export function playAgain(game, random) {
  game.rounds = draw(BLENDS, ROUNDS_PER_GAME, random);
  startGame(game);
}
