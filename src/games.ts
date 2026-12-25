export interface GameDefinition {
  id: string;
  name: string;
  publisher: string;
  description: string;
  url: string;
  accentColor: string;
  badge: string;
}

export const GAMES: readonly GameDefinition[] = [
  {
    id: 'connections',
    name: 'Connections',
    publisher: 'NYTimes',
    description: 'Group four sets of four words that share a hidden thread.',
    url: 'https://www.nytimes.com/games/connections',
    accentColor: '#ba81c5',
    badge: '4×4',
  },
  {
    id: 'wordle',
    name: 'Wordle',
    publisher: 'NYTimes',
    description: 'Guess the five-letter word in six tries or fewer.',
    url: 'https://www.nytimes.com/games/wordle/index.html',
    accentColor: '#538d4e',
    badge: '5L',
  },
  {
    id: 'strands',
    name: 'Strands',
    publisher: 'NYTimes',
    description: 'Uncover theme words and the spangram across the letter grid.',
    url: 'https://www.nytimes.com/games/strands',
    accentColor: '#3b82b6',
    badge: 'Grid',
  },
  {
    id: 'missing-letter',
    name: 'Missing Letter',
    publisher: 'Merriam-Webster',
    description: 'Spot the single missing letter that completes every clue.',
    url: 'https://www.merriam-webster.com/games/missing-letter',
    accentColor: '#2c4c7e',
    badge: 'A–Z',
  },
  {
    id: 'krillion',
    name: 'Krillion',
    publisher: 'Krillion.io',
    description: 'Seven rapid-fire prompts—score deeper by thinking rarer.',
    url: 'https://krillion.io',
    accentColor: '#0f766e',
    badge: 'Deep',
  },
  {
    id: 'minute-cryptic',
    name: 'Minute Cryptic',
    publisher: 'Minute Cryptic',
    description: 'Solve one clever cryptic crossword clue a day.',
    url: 'https://www.minutecryptic.com/',
    accentColor: '#7c3aed',
    badge: 'Clue',
  },
  {
    id: 'daily-tens',
    name: 'Daily Tens',
    publisher: 'DailyTens.com',
    description: "Name all 10 answers in today's category before running out of lives.",
    url: 'https://dailytens.com',
    accentColor: '#d97706',
    badge: 'Top 10',
  },
  {
    id: 'murdle',
    name: 'Murdle',
    publisher: 'Murdle.com',
    description: "Use clues and a logic grid to solve today's cozy murder mystery.",
    url: 'https://murdle.com/',
    accentColor: '#991b1b',
    badge: 'Logic',
  },
  {
    id: 'globle',
    name: 'Globle',
    publisher: 'Globle',
    description: 'Find the mystery country by following warmer colors on the globe.',
    url: 'https://globle-game.com/',
    accentColor: '#0284c7',
    badge: 'Globe',
  },
] as const;
