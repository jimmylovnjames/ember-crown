import { SUITS, SUIT_ICONS, getCardDef } from './cards.js';
import { getAspectForTurn, getCrownMax } from './engine.js';

const CROWN_MAX = getCrownMax();

function $(id) { return document.getElementById(id); }

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function suitData(suitId) {
  return SUITS[suitId] || SUITS.ember;
}

function cardArtSvg(def) {
  const inner = typeof def.art === 'function' ? def.art(`a${def.id.replace(/[^a-z0-9]/gi, '')}`) : '';
  return `<svg viewBox="0 0 120 90" role="img" aria-label="${escapeHtml(def.name)} art">${inner}</svg>`;
}

function renderCard(def, opts = {}) {
  const {
    playable = true,
    selected = false,
    kindled = false,
    keyLabel = '',
    mini = false,
    onClick = null,
    index = 0,
    total = 1,
  } = opts;
  const suit = suitData(def.suit);
  const classes = [
    'card',
    `suit-${def.suit}`,
    mini ? 'card-mini' : 'card-hand',
    selected ? 'selected' : '',
    !playable && !mini ? 'unplayable' : '',
    kindled ? 'kindle-glow' : '',
  ].filter(Boolean).join(' ');

  const style = (!mini && total > 0)
    ? `style="z-index:${index + 1}; transform: rotate(${(index - (total - 1) / 2) * 3.2}deg) translateY(${Math.abs(index - (total - 1) / 2) * 4}px);"`
    : '';
  const keyBadge = keyLabel ? `<div class="card-key">${escapeHtml(keyLabel)}</div>` : '';
  const kindleClass = kindled ? 'kindle-active' : '';

  return `
    <button type="button" class="${classes}" data-hand-index="${index}" data-card-uid="${opts.uid || ''}" ${style} ${(!playable || mini) ? 'tabindex="-1"' : ''} aria-label="${escapeHtml(def.name)}. Cost ${def.cost}. ${escapeHtml(def.text)}">
      <div class="card-top">
        <div class="card-cost">${def.cost}</div>
        <div class="card-suit-badge" style="background:${suit.dark}; color:${suit.glow}; border-color:${suit.color};" title="${suit.name}">${SUIT_ICONS[def.suit] || ''}</div>
      </div>
      <div class="card-art">${cardArtSvg(def)}</div>
      <div class="card-name">${escapeHtml(def.name)}</div>
      <div class="card-type-line">${escapeHtml(suit.name)} ${escapeHtml(def.type)}</div>
      <div class="card-rules">${escapeHtml(def.text)}</div>
      <div class="card-kindle ${kindleClass}"><strong>Kindle:</strong> ${escapeHtml(def.kindleText.replace(/^Kindle:\s*/i, ''))}</div>
      ${keyBadge}
    </button>
  `;
}

function renderTitlePreview() {
  const picks = ['flame_pike', 'glacial_ward', 'astral_sigil'];
  const container = $('title-preview-cards');
  container.innerHTML = picks.map((id, i) => {
    const def = getCardDef(id);
    return `<div class="title-card-wrap">${renderCard(def, { playable: false, mini: true, index: i, total: picks.length, keyLabel: '' })}</div>`;
  }).join('');
}

function renderManaRow(el, mana, maxMana, spentLabel) {
  const gems = [];
  for (let i = 0; i < maxMana; i++) {
    const filled = i < mana;
    gems.push(`<div class="mana-gem ${filled ? 'filled' : 'spent'}" aria-hidden="true"></div>`);
  }
  el.innerHTML = gems.join('') + `<span class="mana-label">${mana} / ${maxMana}</span>`;
  el.setAttribute('aria-label', `${spentLabel} mana ${mana} of ${maxMana}`);
}

function hpPct(actor) {
  return Math.max(0, Math.min(100, (actor.hp / actor.maxHp) * 100));
}

function renderVitals(state) {
  $('enemy-hp-text').textContent = `${state.enemy.hp} / ${state.enemy.maxHp}`;
  $('enemy-hp-fill').style.width = `${hpPct(state.enemy)}%`;
  $('enemy-ward-value').textContent = String(state.enemy.ward);
  $('enemy-deck-count').textContent = String(state.enemy.deck.length);
  $('enemy-discard-count').textContent = String(state.enemy.discard.length);
  renderManaRow($('enemy-mana-row'), state.enemy.mana, state.enemy.maxMana, 'Enemy');

  $('player-hp-text').textContent = `${state.player.hp} / ${state.player.maxHp}`;
  $('player-hp-fill').style.width = `${hpPct(state.player)}%`;
  $('player-ward-value').textContent = String(state.player.ward);
  $('player-deck-count').textContent = String(state.player.deck.length);
  $('player-discard-count').textContent = String(state.player.discard.length);
  renderManaRow($('player-mana-row'), state.player.mana, state.player.maxMana, 'Player');
}

function renderEnemyHand(state) {
  const el = $('enemy-hand-fan');
  const count = state.enemy.hand.length;
  el.innerHTML = '';
  const totalWidth = 160;
  const step = count > 1 ? Math.min(26, totalWidth / (count - 1)) : 0;
  const startX = 20;
  for (let i = 0; i < count; i++) {
    const card = document.createElement('div');
    card.className = 'card-back-mini';
    const mid = (count - 1) / 2;
    const rot = (i - mid) * 6;
    const y = Math.abs(i - mid) * 3;
    card.style.left = `${startX + i * step}px`;
    card.style.top = `${10 + y}px`;
    card.style.transform = `rotate(${rot}deg)`;
    card.style.zIndex = String(i + 1);
    el.appendChild(card);
  }
}

function renderIntent(state) {
  const intent = state.enemyIntent || { type: 'scheme', label: 'Thinking', detail: '...', icon: 'scheme' };
  const iconEl = $('intent-icon');
  const icons = {
    attack: '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M14.5 3l2 2-2.2 2.2 2 2L14 11.5l-2-2L5 16.5V19h2.5l7-7 2 2 2.3-2.3 2 2 2.2-2.2-6.5-6.5L12.3 7 10.3 5l2.2-2z"/></svg>',
    ward: '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M12 2L20 5.5V11c0 5.25-3.4 8.9-8 11-4.6-2.1-8-5.75-8-11V5.5L12 2z"/></svg>',
    scheme: '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M12 2a7 7 0 0 0-4 12.74V18h8v-3.26A7 7 0 0 0 12 2zm-2 18h4v2h-4z"/></svg>',
    mixed: '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M12 2l2 5 5 1-4 4 1 5-4-2.5L8 17l1-5-4-4 5-1z"/></svg>',
    skull: '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M12 2C7.6 2 4 5.6 4 10c0 2.5 1.2 4.7 3 6.2V20h2v-2h2v2h2v-2h2v2h2v-3.8c1.8-1.5 3-3.7 3-6.2 0-4.4-3.6-8-8-8zM9 11a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm6 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/></svg>',
  };
  iconEl.innerHTML = icons[intent.icon] || icons.scheme;
  iconEl.style.color = intent.type === 'attack' ? '#ff9a80' : intent.type === 'ward' ? '#9ad4ff' : intent.type === 'mixed' ? '#ffd090' : '#d8c0f0';
  $('intent-label').textContent = intent.label || 'Planning';
  $('intent-detail').textContent = intent.detail || '';
}

function renderHearth(state) {
  const aspect = getAspectForTurn(state.turnNumber);
  const suit = suitData(aspect);
  const iconEl = $('hearth-aspect-icon');
  iconEl.innerHTML = SUIT_ICONS[aspect] || '';
  iconEl.style.background = suit.dark;
  iconEl.style.color = suit.glow;
  iconEl.style.boxShadow = `0 0 18px ${suit.color}`;
  iconEl.style.borderColor = suit.color;
  $('hearth-aspect-name').textContent = suit.name;
  $('hearth-aspect-name').style.color = suit.glow;
  $('turn-number').textContent = String(state.turnNumber);

  // tint brazier glow
  const glow = document.querySelector('#brazierGlow stop:first-child');
  const glow2 = document.querySelector('#brazierGlow stop:last-child');
  if (glow && glow2) {
    const map = {
      ember: ['#ffdd99', '#ff6600'],
      frost: ['#d8f4ff', '#50a0e8'],
      briar: ['#d8f0a0', '#60a030'],
      aether: ['#ecd8ff', '#a060e8'],
    };
    const [c1, c2] = map[aspect] || map.ember;
    glow.setAttribute('stop-color', c1);
    glow2.setAttribute('stop-color', c2);
  }
}

function renderRelics(container, relics) {
  const slots = [];
  for (let i = 0; i < 2; i++) {
    const r = relics[i];
    if (!r) {
      slots.push(`<div class="relic-slot"><span class="relic-slot-icon" style="background:#2a2018;color:#8a7a68;">&#9671;</span><span class="relic-slot-text"><span class="relic-slot-name" style="color:#8a7a68;font-weight:400;">Empty relic slot</span></span></div>`);
      continue;
    }
    const def = getCardDef(r.defId);
    const suit = suitData(def.suit);
    const desc = def.effect && def.effect.relic ? def.effect.relic.desc : def.text;
    slots.push(`
      <div class="relic-slot filled">
        <span class="relic-slot-icon" style="background:${suit.dark};color:${suit.glow};">${SUIT_ICONS[def.suit] || '&#9670;'}</span>
        <span class="relic-slot-text">
          <div class="relic-slot-name">${escapeHtml(def.name)}</div>
          <div class="relic-slot-desc">${escapeHtml(desc)}</div>
        </span>
      </div>
    `);
  }
  container.innerHTML = slots.join('');
}

function renderClash(state) {
  const playerFrame = $('clash-player-card');
  const enemyFrame = $('clash-enemy-card');
  const clash = state.clash || {};
  const last = state.lastPlayed;

  // For normal play, use lastPlayed for the actor who played; for shot table use clash.
  let playerCardDef = null;
  let playerKindled = false;
  let enemyCardDef = null;
  let enemyKindled = false;

  if (clash.player) {
    playerCardDef = getCardDef(clash.player.defId);
    playerKindled = !!clash.player.kindled;
  } else if (last && last.by === 'player') {
    playerCardDef = getCardDef(last.defId) || (last.name ? { name: last.name, suit: 'ember', type: 'Crown', cost: 0, text: '7 damage + 4 Ward.', kindleText: 'The crown answers.', art: () => '<rect width="120" height="90" fill="#3a1a10"/><text x="60" y="52" font-size="28" text-anchor="middle" fill="#ffd060">&#9813;</text>' } : null);
    playerKindled = !!last.kindled;
  } else if (state.lastPlayerPlayed) {
    playerCardDef = getCardDef(state.lastPlayerPlayed.defId);
    playerKindled = !!state.lastPlayerPlayed.kindled;
  }

  if (clash.enemy) {
    enemyCardDef = getCardDef(clash.enemy.defId);
    enemyKindled = !!clash.enemy.kindled;
  } else if (last && last.by === 'enemy') {
    enemyCardDef = getCardDef(last.defId) || null;
    enemyKindled = !!last.kindled;
  }

  playerFrame.innerHTML = playerCardDef
    ? `${playerKindled ? '<div class="kindle-banner">Kindled</div>' : ''}${renderCard(playerCardDef, { playable: false, mini: true, kindled: playerKindled })}`
    : `<div class="clash-empty">Awaiting your play</div>`;

  enemyFrame.innerHTML = enemyCardDef
    ? `${enemyKindled ? '<div class="kindle-banner">Kindled</div>' : ''}${renderCard(enemyCardDef, { playable: false, mini: true, kindled: enemyKindled })}`
    : `<div class="clash-empty">The Regent waits</div>`;
}

function renderLog(state) {
  const el = $('combat-log');
  const items = state.log.slice(-10);
  el.innerHTML = items.map(line => {
    let cls = '';
    if (line.startsWith('---') || line.startsWith('Turn ')) cls = 'log-turn';
    else if (line.toLowerCase().includes('kindle')) cls = 'log-kindle';
    else if (line.toLowerCase().includes('crown surge') || line.toLowerCase().includes('dark surge')) cls = 'log-crown';
    else if (line.toLowerCase().includes('damage')) cls = 'log-damage';
    return `<li class="${cls}">${escapeHtml(line)}</li>`;
  }).join('');
  el.scrollTop = el.scrollHeight;
}

function renderCrown(state) {
  const meter = $('crown-meter');
  const pips = meter.querySelectorAll('.crown-pip');
  pips.forEach((pip, i) => {
    const filled = i < state.crown;
    pip.classList.toggle('filled', filled);
    pip.classList.toggle('ready', filled && state.crown >= CROWN_MAX);
  });
  const btn = $('btn-crown');
  const ready = state.crown >= CROWN_MAX && state.phase === 'player' && !state.winner;
  btn.disabled = !ready;
  btn.classList.toggle('ready', ready);
}

function renderScore(state) {
  // Show live score estimate
  const base = 0;
  const hpBonus = state.player.hp * 8;
  const dmgBonus = state.stats.damageDealt * 4;
  const kindleBonus = state.stats.kindles * 25;
  const turnPenalty = Math.max(0, (state.turnNumber - 6) * 10);
  const crownBonus = state.crown * 15;
  const relicBonus = state.player.relics.length * 20;
  const total = Math.max(0, base + hpBonus + dmgBonus + kindleBonus + crownBonus + relicBonus - turnPenalty);
  const scoreText = String(state.winner ? state.stats.finalScore : total);
  $('score-value').textContent = scoreText;
}

function renderHand(state, selectedIndex) {
  const el = $('player-hand');
  const aspect = getAspectForTurn(state.turnNumber);
  const cards = state.player.hand;
  el.innerHTML = cards.map((card, i) => {
    const def = getCardDef(card.defId);
    const playable = state.phase === 'player' && !state.winner && state.player.mana >= def.cost;
    const kindled = def.suit === aspect;
    const selected = i === selectedIndex;
    const keyLabel = i < 6 ? String(i + 1) : '';
    return renderCard(def, { playable, selected, kindled, keyLabel, index: i, total: cards.length, uid: card.uid });
  }).join('');
}

function renderEndOverlay(state) {
  const overlay = $('end-overlay');
  const show = state.phase === 'win' || state.phase === 'loss';
  overlay.classList.toggle('active', show);
  overlay.setAttribute('aria-hidden', show ? 'false' : 'true');
  if (!show) return;

  const win = state.phase === 'win';
  const banner = $('end-banner');
  banner.textContent = win ? 'Victory' : 'Defeat';
  banner.className = `end-banner ${win ? 'victory' : 'defeat'}`;
  $('end-subtitle').textContent = win
    ? 'The Ash Regent yields. The Ember Crown is yours.'
    : 'The hearth dims. The Ash Regent claims the crown this day.';

  $('stat-turns').textContent = String(state.stats.turns || state.turnNumber);
  $('stat-damage').textContent = String(state.stats.damageDealt);
  $('stat-kindles').textContent = String(state.stats.kindles);
  $('stat-cards').textContent = String(state.stats.cardsPlayed);
  $('stat-score').textContent = String(state.stats.finalScore);
  const gradeEl = $('stat-grade');
  gradeEl.textContent = state.stats.grade || 'C';
  gradeEl.className = `stat-value grade-value grade-${state.stats.grade || 'C'}`;
}

function renderTopState(state) {
  $('enemy-difficulty-label').textContent = state.difficulty || 'Knight';
  $('player-rank-sub').textContent = state.phase === 'player' ? 'Your move' : (state.phase === 'enemy' ? 'Regent acts...' : (state.phase === 'win' ? 'Crowned in glory' : (state.phase === 'loss' ? 'Fallen, but not forgotten' : 'Defy the Regent')));
  $('btn-end-turn').disabled = state.phase !== 'player' || !!state.winner;
}

export function render(state, ui = {}) {
  const selectedIndex = ui.selectedIndex ?? -1;
  renderVitals(state);
  renderEnemyHand(state);
  renderIntent(state);
  renderHearth(state);
  renderRelics($('enemy-relic-slots'), state.enemy.relics);
  renderRelics($('player-relic-slots'), state.player.relics);
  renderClash(state);
  renderLog(state);
  renderCrown(state);
  renderScore(state);
  renderHand(state, selectedIndex);
  renderTopState(state);
  renderEndOverlay(state);
}

export function showToast(msg, ms = 1600) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), ms);
}

export function showScreen(name) {
  $('title-screen').classList.toggle('active', name === 'title');
  $('game-table').classList.toggle('active', name === 'game');
  // end overlay is managed by render()
  if (name !== 'game') {
    $('end-overlay').classList.remove('active');
    $('end-overlay').setAttribute('aria-hidden', 'true');
  }
}

export function openRules(open) {
  const modal = $('rules-modal');
  modal.classList.toggle('active', !!open);
  modal.setAttribute('aria-hidden', open ? 'false' : 'true');
}

export function setMuteButton(muted) {
  const btn = $('btn-mute');
  btn.textContent = '';
  btn.append(`Sound: ${muted ? 'Off' : 'On'}`);
  const hint = document.createElement('span');
  hint.className = 'key-hint';
  hint.textContent = 'M';
  btn.appendChild(document.createTextNode(' '));
  btn.appendChild(hint);
  btn.classList.toggle('active', muted);
  btn.setAttribute('aria-pressed', muted ? 'true' : 'false');
}

/* ---------- Ember particle canvas ---------- */
export function createEmberCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  let particles = [];
  let running = false;
  let raf = 0;
  let last = 0;

  function spawn(initial) {
    const x = 180 + Math.random() * (W - 360);
    const y = H + (initial ? Math.random() * H : 10);
    return {
      x, y,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -(0.2 + Math.random() * 0.45),
      r: 0.8 + Math.random() * 2.2,
      life: 0,
      maxLife: 240 + Math.random() * 260,
      hue: 20 + Math.random() * 35,
      alpha: 0.25 + Math.random() * 0.55,
    };
  }

  for (let i = 0; i < 70; i++) particles.push(spawn(true));

  function step(ts) {
    if (!running) return;
    const dt = Math.min(32, ts - last || 16);
    last = ts;
    ctx.clearRect(0, 0, W, H);

    // warm hearth pools (subtle)
    const g1 = ctx.createRadialGradient(W * 0.5, H * 0.48, 10, W * 0.5, H * 0.48, 180);
    g1.addColorStop(0, 'rgba(255,140,50,0.07)');
    g1.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    const g2 = ctx.createRadialGradient(W * 0.18, H * 0.2, 10, W * 0.18, H * 0.2, 160);
    g2.addColorStop(0, 'rgba(255,180,90,0.05)');
    g2.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    const g3 = ctx.createRadialGradient(W * 0.82, H * 0.2, 10, W * 0.82, H * 0.2, 160);
    g3.addColorStop(0, 'rgba(255,180,90,0.05)');
    g3.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = g3;
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.life += dt * 0.06;
      p.x += p.vx * dt * 0.6 + Math.sin((p.life + i) * 0.03) * 0.12;
      p.y += p.vy * dt * 0.6;
      const t = p.life / p.maxLife;
      const a = p.alpha * (1 - t) * (t < 0.1 ? t / 0.1 : 1);
      if (p.life >= p.maxLife || p.y < -20) {
        particles[i] = spawn(false);
        continue;
      }
      ctx.beginPath();
      ctx.fillStyle = `hsla(${p.hue}, 100%, 68%, ${a.toFixed(3)})`;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();

      // tiny glow
      if (p.r > 1.6) {
        ctx.beginPath();
        ctx.fillStyle = `hsla(${p.hue + 10}, 100%, 75%, ${(a * 0.25).toFixed(3)})`;
        ctx.arc(p.x, p.y, p.r * 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    raf = requestAnimationFrame(step);
  }

  return {
    start() {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(step);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    renderStaticFrame() {
      // Draw one frame for deterministic shots
      running = false;
      last = performance.now();
      // manually draw a static composition
      ctx.clearRect(0, 0, W, H);
      const g1 = ctx.createRadialGradient(W * 0.5, H * 0.48, 10, W * 0.5, H * 0.48, 180);
      g1.addColorStop(0, 'rgba(255,140,50,0.08)');
      g1.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = g1; ctx.fillRect(0,0,W,H);
      const g2 = ctx.createRadialGradient(W * 0.18, H * 0.2, 10, W * 0.18, H * 0.2, 160);
      g2.addColorStop(0, 'rgba(255,180,90,0.06)'); g2.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = g2; ctx.fillRect(0,0,W,H);
      const g3 = ctx.createRadialGradient(W * 0.82, H * 0.2, 10, W * 0.82, H * 0.2, 160);
      g3.addColorStop(0, 'rgba(255,180,90,0.06)'); g3.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = g3; ctx.fillRect(0,0,W,H);
      // deterministic spark positions
      const rng = mulberry(12345);
      for (let i = 0; i < 70; i++) {
        const x = 220 + rng() * (W - 440);
        const y = 80 + rng() * (H - 140);
        const r = 0.8 + rng() * 2.2;
        const hue = 20 + rng() * 35;
        const a = 0.08 + rng() * 0.35;
        ctx.beginPath();
        ctx.fillStyle = `hsla(${hue}, 100%, 68%, ${a.toFixed(3)})`;
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        if (r > 1.6) {
          ctx.beginPath();
          ctx.fillStyle = `hsla(${hue + 10}, 100%, 75%, ${(a * 0.25).toFixed(3)})`;
          ctx.arc(x, y, r * 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  };
}

function mulberry(seed) {
  let t = seed >>> 0;
  return function() {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function spawnFloatingBadge(text, type, anchorSelector) {
  const anchor = document.querySelector(anchorSelector);
  if (!anchor) return;
  const rect = anchor.getBoundingClientRect();
  const appRect = $('app').getBoundingClientRect();
  const badge = document.createElement('div');
  badge.className = `float-badge ${type}`;
  badge.textContent = text;
  badge.style.left = `${rect.left - appRect.left + rect.width / 2}px`;
  badge.style.top = `${rect.top - appRect.top + rect.height * 0.3}px`;
  $('app').appendChild(badge);
  setTimeout(() => badge.remove(), 1400);
}

export function renderAllTitle() {
  renderTitlePreview();
}
