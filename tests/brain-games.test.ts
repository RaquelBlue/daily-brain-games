import { describe, expect, it } from 'vitest';
import { addDays, getLocalDateKey, getRecentDateKeys } from '../src/date';
import { GAMES } from '../src/games';
import {
  calculateActiveStreak,
  calculateDailySweepStreak,
  calculateGameStreak,
  createDefaultState,
  dismissChristmas,
  isGameCompleted,
  isGameOpenedToday,
  loadState,
  markGameOpened,
  saveState,
  STORAGE_KEY,
  toggleGameCompletion,
} from '../src/storage';

function createMemoryStorage(initial: Record<string, string> = {}): Storage {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('games catalog', () => {
  it('contains all 7 verified games with unique ids and https urls', () => {
    expect(GAMES).toHaveLength(7);
    const ids = new Set(GAMES.map((g) => g.id));
    expect(ids.size).toBe(7);
    for (const game of GAMES) {
      expect(game.url.startsWith('https://')).toBe(true);
    }
  });
});

describe('date helpers', () => {
  it('formats local date without UTC drift late at night', () => {
    const lateNight = new Date(2026, 11, 24, 23, 45, 0);
    expect(getLocalDateKey(lateNight)).toBe('2026-12-24');
  });

  it('handles year rollover cleanly', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
  });

  it('builds recent date keys in chronological order', () => {
    expect(getRecentDateKeys('2026-12-25', 3)).toEqual([
      '2026-12-23',
      '2026-12-24',
      '2026-12-25',
    ]);
  });
});

describe('storage and state', () => {
  it('recovers gracefully from corrupt JSON', () => {
    const mem = createMemoryStorage({ [STORAGE_KEY]: '{not-valid-json' });
    const loaded = loadState(mem, '2026-12-25');
    expect(loaded).toEqual(createDefaultState('2026-12-25'));
  });

  it('persists and reloads state cleanly', () => {
    const mem = createMemoryStorage();
    let state = createDefaultState('2026-12-25');
    state = toggleGameCompletion(state, 'wordle', '2026-12-25');
    state = markGameOpened(state, 'connections', '2026-12-25');
    state = dismissChristmas(state);

    expect(saveState(state, mem)).toBe(true);
    const reloaded = loadState(mem, '2026-12-25');
    expect(isGameCompleted(reloaded, 'wordle', '2026-12-25')).toBe(true);
    expect(isGameOpenedToday(reloaded, 'connections', '2026-12-25')).toBe(true);
    expect(reloaded.christmasDismissed).toBe(true);
  });

  it('toggles completion on and off and cleans empty date keys', () => {
    let state = createDefaultState('2026-12-25');
    state = toggleGameCompletion(state, 'strands', '2026-12-25');
    expect(isGameCompleted(state, 'strands', '2026-12-25')).toBe(true);

    state = toggleGameCompletion(state, 'strands', '2026-12-25');
    expect(isGameCompleted(state, 'strands', '2026-12-25')).toBe(false);
    expect(state.completions['2026-12-25']).toBeUndefined();
  });
});

describe('streak calculations', () => {
  it('counts per-game streak with morning grace period', () => {
    const completions = {
      '2026-12-22': ['wordle'],
      '2026-12-23': ['wordle'],
      '2026-12-24': ['wordle'],
    };
    expect(calculateGameStreak(completions, 'wordle', '2026-12-25')).toBe(3);
    expect(calculateGameStreak(completions, 'wordle', '2026-12-26')).toBe(0);
  });

  it('counts daily sweep streak when all 6 games are completed', () => {
    const allIds = GAMES.map((g) => g.id);
    const completions = {
      '2026-12-23': allIds,
      '2026-12-24': allIds,
      '2026-12-25': ['wordle'],
    };
    expect(calculateDailySweepStreak(completions, GAMES.length, '2026-12-25')).toBe(2);
    expect(calculateActiveStreak(completions, '2026-12-25')).toBe(3);
  });
});
