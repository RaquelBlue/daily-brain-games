import { addDays } from './date';

export const STORAGE_KEY = 'daily-brain-games:v1';

export interface AppState {
  version: 1;
  completions: Record<string, string[]>;
  openedToday: {
    date: string;
    gameIds: string[];
  };
  christmasDismissed: boolean;
}

export function createDefaultState(todayKey = ''): AppState {
  return {
    version: 1,
    completions: {},
    openedToday: {
      date: todayKey,
      gameIds: [],
    },
    christmasDismissed: false,
  };
}

export function loadState(storage: Storage | undefined = getSafeLocalStorage(), todayKey = ''): AppState {
  const fallback = createDefaultState(todayKey);
  if (!storage) return fallback;

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (parsed.version !== 1 || typeof parsed !== 'object' || parsed === null) {
      return fallback;
    }

    const completions: Record<string, string[]> = {};
    if (parsed.completions && typeof parsed.completions === 'object') {
      for (const [dateKey, ids] of Object.entries(parsed.completions)) {
        if (Array.isArray(ids)) {
          completions[dateKey] = ids.filter((id): id is string => typeof id === 'string');
        }
      }
    }

    const openedDate =
      parsed.openedToday && typeof parsed.openedToday.date === 'string'
        ? parsed.openedToday.date
        : todayKey;
    const openedIds =
      parsed.openedToday && Array.isArray(parsed.openedToday.gameIds)
        ? parsed.openedToday.gameIds.filter((id): id is string => typeof id === 'string')
        : [];

    return {
      version: 1,
      completions,
      openedToday:
        todayKey && openedDate !== todayKey
          ? { date: todayKey, gameIds: [] }
          : { date: openedDate, gameIds: openedIds },
      christmasDismissed: Boolean(parsed.christmasDismissed),
    };
  } catch {
    return fallback;
  }
}

export function saveState(state: AppState, storage: Storage | undefined = getSafeLocalStorage()): boolean {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

function getSafeLocalStorage(): Storage | undefined {
  try {
    return typeof window !== 'undefined' ? window.localStorage : undefined;
  } catch {
    return undefined;
  }
}

export function isGameCompleted(state: AppState, gameId: string, dateKey: string): boolean {
  const list = state.completions[dateKey] ?? [];
  return list.includes(gameId);
}

export function isGameOpenedToday(state: AppState, gameId: string, todayKey: string): boolean {
  if (state.openedToday.date !== todayKey) return false;
  return state.openedToday.gameIds.includes(gameId);
}

export function toggleGameCompletion(state: AppState, gameId: string, todayKey: string): AppState {
  const existing = state.completions[todayKey] ?? [];
  const nextList = existing.includes(gameId)
    ? existing.filter((id) => id !== gameId)
    : [...existing, gameId];

  const nextCompletions = { ...state.completions };
  if (nextList.length === 0) {
    delete nextCompletions[todayKey];
  } else {
    nextCompletions[todayKey] = nextList;
  }

  return {
    ...state,
    completions: nextCompletions,
  };
}

export function markGameOpened(state: AppState, gameId: string, todayKey: string): AppState {
  const currentIds = state.openedToday.date === todayKey ? state.openedToday.gameIds : [];
  if (currentIds.includes(gameId)) {
    return state.openedToday.date === todayKey
      ? state
      : { ...state, openedToday: { date: todayKey, gameIds: currentIds } };
  }

  return {
    ...state,
    openedToday: {
      date: todayKey,
      gameIds: [...currentIds, gameId],
    },
  };
}

export function dismissChristmas(state: AppState): AppState {
  if (state.christmasDismissed) return state;
  return {
    ...state,
    christmasDismissed: true,
  };
}

function calculateStreakWithGrace(
  todayKey: string,
  predicate: (dateKey: string) => boolean,
): number {
  let cursor = predicate(todayKey) ? todayKey : addDays(todayKey, -1);
  if (!predicate(cursor)) return 0;

  let streak = 0;
  while (predicate(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function calculateGameStreak(
  completions: Record<string, string[]>,
  gameId: string,
  todayKey: string,
): number {
  return calculateStreakWithGrace(todayKey, (dateKey) =>
    (completions[dateKey] ?? []).includes(gameId),
  );
}

export function calculateDailySweepStreak(
  completions: Record<string, string[]>,
  totalGames: number,
  todayKey: string,
): number {
  return calculateStreakWithGrace(
    todayKey,
    (dateKey) => (completions[dateKey] ?? []).length >= totalGames,
  );
}

export function calculateActiveStreak(
  completions: Record<string, string[]>,
  todayKey: string,
): number {
  return calculateStreakWithGrace(
    todayKey,
    (dateKey) => (completions[dateKey] ?? []).length > 0,
  );
}
