// BLEND! — the portmanteau game: tuning and the word bank.
//
// Every round shows two ingredient words and a clue. The player types the
// blend: the one word the two ingredients melt into. The two ingredients are
// joined at a weld: the letters both words share at the splice, which the
// game names as a hint ("They melt together on: O"). A weld of "" means a
// clean splice: the two words join with no shared letters at the join.
// A blend is always pre + weld + post, so the weld's letters sit exactly
// where the two ingredients meet.

export const ROUNDS_PER_GAME = 8;
export const GUESSES_PER_ROUND = 4;
export const ROUND_SECONDS = 45;
export const POINTS_SOLVED = 100;
export const POINTS_TIME_BONUS_MAX = 50;
export const POINTS_STREAK_STEP = 25;
export const BEST_KEY = 'blend-best-score';

/** The blends: { a, b, blend, clue, pre, weld, post }. blend === pre + weld + post. */
export const BLENDS = [
  { a: 'SMOKE', b: 'FOG', blend: 'SMOG', clue: 'hazy air hanging over a city', pre: 'SM', weld: 'O', post: 'G' },
  { a: 'SPOON', b: 'FORK', blend: 'SPORK', clue: 'one utensil that scoops and spears', pre: 'SP', weld: 'O', post: 'RK' },
  { a: 'MOTOR', b: 'HOTEL', blend: 'MOTEL', clue: 'a roadside inn for drivers', pre: 'M', weld: 'OT', post: 'EL' },
  { a: 'BREAKFAST', b: 'LUNCH', blend: 'BRUNCH', clue: 'a late-morning meal', pre: 'BR', weld: '', post: 'UNCH' },
  { a: 'FRIEND', b: 'ENEMY', blend: 'FRENEMY', clue: 'a friend you cannot quite trust', pre: 'FR', weld: 'EN', post: 'EMY' },
  { a: 'HUNGRY', b: 'ANGRY', blend: 'HANGRY', clue: 'mad because you need food', pre: 'H', weld: '', post: 'ANGRY' },
  { a: 'CHILL', b: 'RELAX', blend: 'CHILLAX', clue: 'calm down and take it easy', pre: 'CHILL', weld: '', post: 'AX' },
  { a: 'STAY', b: 'VACATION', blend: 'STAYCATION', clue: 'a holiday spent at home', pre: 'STAY', weld: '', post: 'CATION' },
  { a: 'GLAMOUR', b: 'CAMPING', blend: 'GLAMPING', clue: 'camping, but fancy', pre: 'GLAM', weld: '', post: 'PING' },
  { a: 'WEB', b: 'SEMINAR', blend: 'WEBINAR', clue: 'a class held online', pre: 'WEB', weld: '', post: 'INAR' },
  { a: 'VIDEO', b: 'BLOG', blend: 'VLOG', clue: 'a diary filmed, not written', pre: 'V', weld: '', post: 'LOG' },
  { a: 'CAMERA', b: 'RECORDER', blend: 'CAMCORDER', clue: 'it films and records in one', pre: 'CAM', weld: '', post: 'CORDER' },
  { a: 'GUESS', b: 'ESTIMATE', blend: 'GUESSTIMATE', clue: 'a rough, educated guess', pre: 'GUESS', weld: '', post: 'TIMATE' },
  { a: 'GIANT', b: 'ENORMOUS', blend: 'GINORMOUS', clue: 'really, really big', pre: 'GI', weld: 'N', post: 'ORMOUS' },
  { a: 'INFORMATION', b: 'COMMERCIAL', blend: 'INFOMERCIAL', clue: 'a TV ad that teaches as it sells', pre: 'INFO', weld: 'M', post: 'ERCIAL' },
  { a: 'MOCK', b: 'DOCUMENTARY', blend: 'MOCKUMENTARY', clue: 'a fake documentary, played for laughs', pre: 'MOCK', weld: '', post: 'UMENTARY' },
  { a: 'WORK', b: 'ALCOHOLIC', blend: 'WORKAHOLIC', clue: 'someone who just cannot stop working', pre: 'WORK', weld: '', post: 'AHOLIC' },
  { a: 'CYBERNETIC', b: 'ORGANISM', blend: 'CYBORG', clue: 'half person, half machine', pre: 'CYB', weld: '', post: 'ORG' },
  { a: 'BRITAIN', b: 'EXIT', blend: 'BREXIT', clue: 'Britain leaves the European Union', pre: 'BR', weld: '', post: 'EXIT' },
  { a: 'SIMULTANEOUS', b: 'BROADCAST', blend: 'SIMULCAST', clue: 'aired on TV and radio at once', pre: 'SIMUL', weld: '', post: 'CAST' },
  { a: 'EMOTION', b: 'ICON', blend: 'EMOTICON', clue: 'a smiley made of punctuation', pre: 'EMOT', weld: '', post: 'ICON' },
  { a: 'NET', b: 'ETIQUETTE', blend: 'NETIQUETTE', clue: 'good manners online', pre: 'NET', weld: '', post: 'IQUETTE' },
  { a: 'EDUCATION', b: 'ENTERTAINMENT', blend: 'EDUTAINMENT', clue: 'learning that feels like play', pre: 'EDU', weld: 'T', post: 'AINMENT' },
  { a: 'FANTASTIC', b: 'FABULOUS', blend: 'FANTABULOUS', clue: 'wonderful, times two', pre: 'FANT', weld: 'A', post: 'BULOUS' },
  { a: 'BIOGRAPHICAL', b: 'PICTURE', blend: 'BIOPIC', clue: 'a film about a real person’s life', pre: 'BIO', weld: '', post: 'PIC' },
  { a: 'FROZEN', b: 'YOGURT', blend: 'FROYO', clue: 'soft-serve you top yourself', pre: 'FRO', weld: '', post: 'YO' },
  { a: 'DOCUMENTARY', b: 'DRAMA', blend: 'DOCUDRAMA', clue: 'a true story, dramatised', pre: 'DOCU', weld: '', post: 'DRAMA' },
  { a: 'NET', b: 'CITIZEN', blend: 'NETIZEN', clue: 'a citizen of the internet', pre: 'NET', weld: '', post: 'IZEN' },
  { a: 'WEB', b: 'LOG', blend: 'BLOG', clue: 'a journal published online', pre: 'B', weld: '', post: 'LOG' },
  { a: 'BRO', b: 'ROMANCE', blend: 'BROMANCE', clue: 'two best mates, closer than close', pre: 'BR', weld: 'O', post: 'MANCE' },
];
