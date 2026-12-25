import './styles.css';
import { formatDisplayDate, formatShortDayLabel, getLocalDateKey, getRecentDateKeys } from './date';
import { GAMES } from './games';
import {
  calculateActiveStreak,
  calculateDailySweepStreak,
  calculateGameStreak,
  dismissChristmas,
  isGameCompleted,
  isGameOpenedToday,
  loadState,
  markGameOpened,
  saveState,
  toggleGameCompletion,
} from './storage';

let todayKey = getLocalDateKey();
let state = loadState(undefined, todayKey);

const dateEl = document.getElementById('today-date');
const progressHeadlineEl = document.getElementById('progress-headline');
const progressTrackEl = document.getElementById('progress-bar-track');
const progressFillEl = document.getElementById('progress-fill');
const activeStreakEl = document.getElementById('active-streak');
const sweepStreakEl = document.getElementById('sweep-streak');
const historyStripEl = document.getElementById('history-strip');
const gamesGridEl = document.getElementById('games-grid');
const christmasDialog = document.getElementById('christmas-dialog') as HTMLDialogElement | null;
const openChristmasBtn = document.getElementById('open-christmas-btn');

function persistAndRender(): void {
  saveState(state);
  render();
}

function render(): void {
  if (dateEl) {
    dateEl.textContent = formatDisplayDate();
  }

  const completedToday = (state.completions[todayKey] ?? []).length;
  if (progressHeadlineEl) {
    progressHeadlineEl.textContent =
      completedToday === GAMES.length
        ? `All ${GAMES.length} completed today!`
        : `${completedToday} of ${GAMES.length} completed`;
  }

  if (progressTrackEl && progressFillEl) {
    progressTrackEl.setAttribute('aria-valuenow', String(completedToday));
    const pct = Math.round((completedToday / GAMES.length) * 100);
    progressFillEl.style.width = `${pct}%`;
  }

  if (activeStreakEl) {
    activeStreakEl.textContent = String(calculateActiveStreak(state.completions, todayKey));
  }

  if (sweepStreakEl) {
    sweepStreakEl.textContent = String(
      calculateDailySweepStreak(state.completions, GAMES.length, todayKey),
    );
  }

  if (historyStripEl) {
    historyStripEl.innerHTML = '';
    const recentKeys = getRecentDateKeys(todayKey, 7);
    for (const key of recentKeys) {
      const count = (state.completions[key] ?? []).length;
      const dayEl = document.createElement('div');
      dayEl.className = 'history-day';

      const dotEl = document.createElement('div');
      dotEl.className = 'history-dot';
      if (count >= GAMES.length) {
        dotEl.classList.add('full');
        dotEl.textContent = '✓';
      } else if (count > 0) {
        dotEl.classList.add('partial');
        dotEl.textContent = String(count);
      } else {
        dotEl.textContent = '·';
      }

      const labelEl = document.createElement('span');
      labelEl.className = 'history-label';
      labelEl.textContent = key === todayKey ? 'Today' : formatShortDayLabel(key);

      dayEl.append(dotEl, labelEl);
      historyStripEl.appendChild(dayEl);
    }
  }

  if (gamesGridEl) {
    gamesGridEl.innerHTML = '';
    for (const game of GAMES) {
      const done = isGameCompleted(state, game.id, todayKey);
      const opened = isGameOpenedToday(state, game.id, todayKey);
      const streak = calculateGameStreak(state.completions, game.id, todayKey);

      const card = document.createElement('article');
      card.className = `game-card${done ? ' is-done' : ''}`;
      card.style.setProperty('--card-accent', game.accentColor);

      const top = document.createElement('div');

      const meta = document.createElement('div');
      meta.className = 'game-meta';
      const pub = document.createElement('span');
      pub.className = 'game-publisher';
      pub.textContent = game.publisher;
      const streakBadge = document.createElement('span');
      streakBadge.className = 'game-streak';
      streakBadge.textContent = streak > 0 ? `${streak}d streak` : opened ? 'Opened today' : 'Ready';
      meta.append(pub, streakBadge);

      const titleRow = document.createElement('div');
      titleRow.className = 'game-title-row';
      const badge = document.createElement('span');
      badge.className = 'game-badge';
      badge.textContent = game.badge;
      const title = document.createElement('h2');
      title.className = 'game-title';
      title.textContent = game.name;
      titleRow.append(badge, title);

      const desc = document.createElement('p');
      desc.className = 'game-description';
      desc.textContent = game.description;

      top.append(meta, titleRow, desc);

      const actions = document.createElement('div');
      actions.className = 'game-actions';

      const playLink = document.createElement('a');
      playLink.className = 'btn-play';
      playLink.href = game.url;
      playLink.target = '_blank';
      playLink.rel = 'noopener noreferrer';
      playLink.textContent = 'Play';
      playLink.addEventListener('click', () => {
        state = markGameOpened(state, game.id, todayKey);
        persistAndRender();
      });

      const doneBtn = document.createElement('button');
      doneBtn.type = 'button';
      doneBtn.className = 'btn-done';
      doneBtn.setAttribute('aria-pressed', String(done));
      doneBtn.textContent = done ? 'Done ✓' : 'Mark Done';
      doneBtn.addEventListener('click', () => {
        state = toggleGameCompletion(state, game.id, todayKey);
        persistAndRender();
      });

      actions.append(playLink, doneBtn);
      card.append(top, actions);
      gamesGridEl.appendChild(card);
    }
  }
}

function setupChristmasDialog(): void {
  if (!christmasDialog) return;

  // Mandatory Safari fallback for closedby="any"
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e: PointerEvent): boolean => {
      const r = christmasDialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    christmasDialog.addEventListener('pointerdown', (e) => {
      pressedOutside = outside(e);
    });
    christmasDialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e)) {
        christmasDialog.close();
      }
    });
  }

  christmasDialog.addEventListener('close', () => {
    christmasDialog.returnValue = '';
    if (!state.christmasDismissed) {
      state = dismissChristmas(state);
      saveState(state);
    }
  });

  openChristmasBtn?.addEventListener('click', () => {
    if (!christmasDialog.open) {
      christmasDialog.showModal();
    }
  });

  if (!state.christmasDismissed && !christmasDialog.open) {
    christmasDialog.showModal();
  }
}

function refreshDateIfChanged(): void {
  const nextKey = getLocalDateKey();
  if (nextKey !== todayKey) {
    todayKey = nextKey;
    state = loadState(undefined, todayKey);
    render();
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    refreshDateIfChanged();
  }
});
window.addEventListener('focus', refreshDateIfChanged);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

render();
setupChristmasDialog();
