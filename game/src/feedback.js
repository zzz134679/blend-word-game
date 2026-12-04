// Letter feedback for one guess against the answer, Wordle-style:
// 'hit'  — the right letter in the right slot,
// 'near' — the letter is in the answer but in another slot,
// 'miss' — the letter is not in the answer (or the answer has no more of it).
// Duplicate letters are handled by counting: a letter can only be marked
// 'near' as many times as the answer still holds it after the hits.

export const HIT = 'hit';
export const NEAR = 'near';
export const MISS = 'miss';

export function scoreGuess(answer, guess) {
  const marks = new Array(guess.length).fill(MISS);
  const left = {};
  for (let i = 0; i < answer.length; i += 1) {
    if (guess[i] === answer[i]) marks[i] = HIT;
    else left[answer[i]] = (left[answer[i]] ?? 0) + 1;
  }
  for (let i = 0; i < guess.length; i += 1) {
    if (marks[i] === HIT) continue;
    const letter = guess[i];
    if ((left[letter] ?? 0) > 0) {
      marks[i] = NEAR;
      left[letter] -= 1;
    }
  }
  return marks;
}

/** The best mark a letter has earned across guesses, for the keyboard. */
export function bestMark(marks) {
  if (marks.includes(HIT)) return HIT;
  if (marks.includes(NEAR)) return NEAR;
  if (marks.includes(MISS)) return MISS;
  return null;
}
