import { createGame, createShotState, playCard, triggerCrownSurge, endPlayerTurn, getAspectForTurn } from './engine.js';
import { getCardDef } from './cards.js';
import { SFX, toggleMute, isMuted, unlockAudio } from './audio.js';
import { render, showScreen, openRules, setMuteButton, createEmberCanvas, spawnFloatingBadge, renderAllTitle, showToast } from './render.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotSeedRaw = params.get('seed');
const shotSeed = shotSeedRaw !== null && Number.isFinite(Number(shotSeedRaw)) ? Number(shotSeedRaw) : 1;

let difficulty = 'Knight';
let state = null;
let selectedIndex = -1;
let rulesOpen = false;
let shotMode = false;

const canvas = document.getElementById('ember-canvas');
const embers = createEmberCanvas(canvas);

function currentDifficulty() { return difficulty; }

function freshGame() {
  state = createGame(difficulty, shotMode ? shotSeed : Date.now());
  selectedIndex = -1;
  rulesOpen = false;
  openRules(false);
  showScreen('game');
  render(state, { selectedIndex });
  embers.start();
  SFX.turn();
}

function goTitle() {
  state = createGame(difficulty, shotMode ? shotSeed : Date.now());
  state.phase = 'title';
  selectedIndex = -1;
  rulesOpen = false;
  openRules(false);
  showScreen('title');
  renderAllTitle();
  if (shotMode) embers.renderStaticFrame(); else embers.start();
}

function endGameIfNeeded() {
  if (!state || !state.winner) return false;
  if (state.phase === 'win') { SFX.victory(); }
  else if (state.phase === 'loss') { SFX.defeat(); }
  return true;
}

function tryPlay(index) {
  if (!state || state.phase !== 'player' || state.winner) return;
  if (index < 0 || index >= state.player.hand.length) return;
  const card = state.player.hand[index];
  const def = getCardDef(card.defId);
  if (state.player.mana < def.cost) {
    SFX.error();
    showToast('Not enough mana.');
    return;
  }
  const result = playCard(state, index, true);
  if (!result.ok) {
    SFX.error();
    showToast(result.reason || 'Cannot play that card.');
    return;
  }
  SFX.play();
  if (result.kindled) {
    SFX.kindle();
    showToast(`Kindle! ${def.name} — +1 Crown Charge`);
    spawnFloatingBadge('KINDLE', 'crown', '#hearth-brazier');
  }
  state.animations.forEach((anim, i) => {
    const target = anim.target === 'player' ? '#player-vitals' : '#enemy-bar-target';
    const fallback = anim.target === 'player' ? '.player-portrait-block' : '.enemy-portrait-block';
    const selector = document.querySelector(target) ? target : fallback;
    const sign = anim.type === 'damage' ? '-' : '+';
    const badgeType = anim.type === 'damage' ? 'damage' : anim.type === 'ward' ? 'ward' : anim.type === 'heal' ? 'heal' : 'crown';
    setTimeout(() => spawnFloatingBadge(`${sign}${anim.amount}`, badgeType, selector), i * 90);
  });
  selectedIndex = -1;
  render(state, { selectedIndex });
  endGameIfNeeded();
}

function tryEndTurn() {
  if (!state || state.phase !== 'player' || state.winner) return;
  SFX.turn();
  endPlayerTurn(state);
  const animations = state.animations || [];
  animations.forEach((anim, i) => {
    const selector = anim.target === 'player' ? '.player-portrait-block' : '.enemy-portrait-block';
    const sign = anim.type === 'damage' ? '-' : '+';
    const badgeType = anim.type === 'damage' ? 'damage' : anim.type === 'ward' ? 'ward' : anim.type === 'heal' ? 'heal' : 'crown';
    setTimeout(() => spawnFloatingBadge(`${sign}${anim.amount}`, badgeType, selector), i * 90);
  });
  selectedIndex = -1;
  render(state, { selectedIndex });
  endGameIfNeeded();
}

function tryCrownSurge() {
  if (!state || state.phase !== 'player' || state.winner) return;
  const result = triggerCrownSurge(state);
  if (!result.ok) {
    SFX.error();
    showToast(result.reason || 'Crown Surge is not ready.');
    return;
  }
  SFX.crown();
  showToast('CROWN SURGE! 7 damage and 4 Ward.');
  spawnFloatingBadge('CROWN SURGE', 'crown', '#hearth-brazier');
  render(state, { selectedIndex });
  endGameIfNeeded();
}

function moveSelection(delta) {
  if (!state || state.phase !== 'player' || !state.player.hand.length) return;
  if (selectedIndex < 0) selectedIndex = delta > 0 ? 0 : state.player.hand.length - 1;
  else selectedIndex = (selectedIndex + delta + state.player.hand.length) % state.player.hand.length;
  render(state, { selectedIndex });
}

function toggleRules(force) {
  rulesOpen = typeof force === 'boolean' ? force : !rulesOpen;
  openRules(rulesOpen);
  if (rulesOpen) SFX.draw();
}

function handleMute() {
  const muted = toggleMute();
  setMuteButton(muted);
  showToast(muted ? 'Audio muted.' : 'Audio on.');
}

function setupEvents() {
  document.getElementById('difficulty-buttons').addEventListener('click', (e) => {
    const btn = e.target.closest('.diff-btn');
    if (!btn) return;
    difficulty = btn.dataset.difficulty;
    document.querySelectorAll('.diff-btn').forEach(b => {
      const on = b === btn;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    SFX.draw();
  });

  document.getElementById('btn-play').addEventListener('click', () => { unlockAudio(); freshGame(); });
  document.getElementById('btn-how').addEventListener('click', () => { unlockAudio(); toggleRules(true); });
  document.getElementById('btn-rules').addEventListener('click', () => { unlockAudio(); toggleRules(true); });
  document.getElementById('btn-close-rules').addEventListener('click', () => toggleRules(false));
  document.getElementById('rules-backdrop').addEventListener('click', () => toggleRules(false));

  document.getElementById('btn-end-turn').addEventListener('click', () => { unlockAudio(); tryEndTurn(); });
  document.getElementById('btn-crown').addEventListener('click', () => { unlockAudio(); tryCrownSurge(); });
  document.getElementById('btn-mute').addEventListener('click', () => { unlockAudio(); handleMute(); });
  document.getElementById('btn-restart').addEventListener('click', () => { unlockAudio(); freshGame(); showToast('Duel restarted.'); });
  document.getElementById('btn-play-again').addEventListener('click', () => { unlockAudio(); freshGame(); });
  document.getElementById('btn-end-title').addEventListener('click', () => { unlockAudio(); goTitle(); });

  document.getElementById('player-hand').addEventListener('click', (e) => {
    const cardEl = e.target.closest('.card-hand');
    if (!cardEl) return;
    unlockAudio();
    const idx = Number(cardEl.dataset.handIndex);
    if (Number.isInteger(idx)) tryPlay(idx);
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat && (e.key === ' ' || e.key.toLowerCase() === 'e')) return;
    if (rulesOpen) {
      if (e.key === 'Escape' || e.key.toLowerCase() === 'h') { e.preventDefault(); toggleRules(false); }
      return;
    }
    const key = e.key;
    const lower = key.toLowerCase();

    if (/^[1-6]$/.test(key)) {
      e.preventDefault();
      unlockAudio();
      const idx = Number(key) - 1;
      if (idx < (state?.player.hand.length || 0)) {
        selectedIndex = idx;
        tryPlay(idx);
      }
      return;
    }
    if (key === 'ArrowLeft') { e.preventDefault(); unlockAudio(); moveSelection(-1); return; }
    if (key === 'ArrowRight') { e.preventDefault(); unlockAudio(); moveSelection(1); return; }
    if (key === 'Enter') {
      e.preventDefault();
      unlockAudio();
      if (state && state.phase === 'title') freshGame();
      else if (state && (state.phase === 'win' || state.phase === 'loss')) freshGame();
      else if (selectedIndex >= 0) tryPlay(selectedIndex);
      else if (state?.player.hand.length) tryPlay(0);
      return;
    }
    if (key === ' ' || lower === 'e') { e.preventDefault(); unlockAudio(); tryEndTurn(); return; }
    if (lower === 'c') { e.preventDefault(); unlockAudio(); tryCrownSurge(); return; }
    if (lower === 'h') { e.preventDefault(); unlockAudio(); toggleRules(true); return; }
    if (lower === 'm') { e.preventDefault(); unlockAudio(); handleMute(); return; }
    if (lower === 'r') { e.preventDefault(); unlockAudio(); freshGame(); showToast('Duel restarted.'); return; }
    if (key === 'Escape' && state && state.phase !== 'title') { e.preventDefault(); goTitle(); return; }
  });

  window.addEventListener('pointerdown', () => unlockAudio(), { once: true });
}

function start() {
  setupEvents();
  renderAllTitle();
  setMuteButton(isMuted());

  if (shotName && ['title', 'table', 'win', 'loss'].includes(shotName)) {
    shotMode = true;
    state = createShotState(shotName);
    if (shotName === 'title') {
      showScreen('title');
      renderAllTitle();
      embers.renderStaticFrame();
    } else {
      showScreen('game');
      render(state, { selectedIndex: -1 });
      embers.renderStaticFrame();
      if (shotName === 'win') { /* overlay shown by render */ }
    }
    return;
  }

  goTitle();
  embers.start();
}

start();
