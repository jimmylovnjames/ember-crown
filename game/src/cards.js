/** Card and suit definitions for Ember Crown. */

export const SUITS = {
  ember:  { id: 'ember',  name: 'Ember',  color: '#e85a2a', glow: '#ffb06a', dark: '#5a1a0a', icon: 'flame', motto: 'Strike & Burn' },
  frost:  { id: 'frost',  name: 'Frost',  color: '#6bc7ff', glow: '#c9eeff', dark: '#0a2742', icon: 'crystal', motto: 'Ward & Chill' },
  briar:  { id: 'briar',  name: 'Briar',  color: '#6dca5a', glow: '#c8f0a8', dark: '#163312', icon: 'thorn', motto: 'Siphon & Vitality' },
  aether: { id: 'aether', name: 'Aether', color: '#c79bff', glow: '#f0dcff', dark: '#2a1645', icon: 'star', motto: 'Draw & Combo' },
};

export const SUIT_ORDER = ['ember', 'frost', 'briar', 'aether'];

export const SUIT_ICONS = {
  ember: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2c1 4-1 5-2 7-1.2 2.4.2 4.2 2 5 0-2 1.2-3.2 2.5-4.5C16 8 17 6.5 16.5 4c2 2 3.5 5 2 8.5-1 2.4-3.2 4-6.5 4.5 2.5 1 5.5.5 7.5-1.5 2.5-2.5 2.8-7-.5-10.5C17 2.5 14.5 1 12 2z"/><path fill="currentColor" opacity=".7" d="M10 14c-.5 2 .5 3.5 2 4.5-2.5-.2-4.8-2-5-4.8-.2-2.2 1-4 2.2-5.5-.2 2 .2 3.8.8 5.8z"/></svg>`,
  frost: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M11 2h2v4.2l2.8-1.6 1 1.7L14 8l2.8 1.7-1 1.7L13 9.8V14h-2V9.8l-2.8 1.6-1-1.7L10 8 7.2 6.3l1-1.7L11 6.2V2z"/><path fill="currentColor" d="M11 10h2v4.2l2.8-1.6 1 1.7-2.8 1.7 2.8 1.7-1 1.7-2.8-1.6V22h-2v-4.2l-2.8 1.6-1-1.7 2.8-1.7-2.8-1.7 1-1.7 2.8 1.6V10z" opacity=".75"/><path fill="currentColor" d="M4 11h4v2H4zM16 11h4v2h-4z" opacity=".8"/></svg>`,
  briar: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 3c1.5 2.5 1.5 4.5 0 7-1.5-2.5-1.5-4.5 0-7z"/><path fill="currentColor" d="M12 8c2.8 1.2 4.5 2.8 5.2 5.5-2.8-.8-4.5-2.2-5.2-5.5zM12 8c-2.8 1.2-4.5 2.8-5.2 5.5 2.8-.8 4.5-2.2 5.2-5.5z"/><path fill="currentColor" d="M12 12c1.8 1.5 2.8 3.3 2.8 5.8-2-.8-3-2.2-3.4-4.2-.4 2-1.4 3.4-3.4 4.2 0-2.5 1-4.3 2.8-5.8l.6-.5.6.5z"/><path fill="currentColor" d="M11.2 17.5h1.6V22h-1.6z" opacity=".8"/><circle cx="7.2" cy="12.5" r="1" fill="currentColor" opacity=".7"/><circle cx="16.8" cy="12.5" r="1" fill="currentColor" opacity=".7"/></svg>`,
  aether: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2l1.8 4.8L18.5 8l-4 3.8 1 5.2-3.5-2.2L8.5 17l1-5.2L5.5 8l4.7-1.2L12 2z"/><path fill="currentColor" d="M5 3l.7 1.8L7.5 5.5 5.8 6.2 5 8l-.8-1.8L2.5 5.5l1.7-.7L5 3zM19 14l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8z" opacity=".75"/></svg>`,
};

// Each card: id, name, suit, type, cost, text, kindleText, art (SVG inner), and effect metadata used by engine.
// effect: { damage, ward, heal, draw, selfDamage, chill (enemy loses mana next turn), crown, addMana, relic }
// kindle: extra effect applied when played on matching Hearth Aspect.
export const CARDS = [
  {
    id: 'cinder_lash', name: 'Cinder Lash', suit: 'ember', type: 'Attack', cost: 1,
    text: 'Deal 4 damage.', kindleText: 'Kindle: +2 damage.',
    effect: { damage: 4 }, kindle: { damage: 2 },
    art: (c) => `
      <defs>
        <linearGradient id="${c}g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffdd88"/><stop offset="100%" stop-color="#ff4a1a"/></linearGradient>
        <radialGradient id="${c}g2" cx="50%" cy="60%" r="50%"><stop offset="0%" stop-color="#fff2b8"/><stop offset="100%" stop-color="#ff6a2a" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="120" height="90" rx="8" fill="#2a1008"/>
      <ellipse cx="60" cy="55" rx="38" ry="22" fill="url(#${c}g2)" opacity=".8"/>
      <path d="M18 62 C35 40, 50 52, 62 34 C68 48, 82 38, 100 18" fill="none" stroke="url(#${c}g1)" stroke-width="5" stroke-linecap="round"/>
      <path d="M22 68 C40 50, 55 58, 68 42 C76 54, 86 46, 98 30" fill="none" stroke="#ffb060" stroke-width="2" stroke-linecap="round" opacity=".9"/>
      <path d="M92 18l6-2-2 6 6 2-6 2 2 6-6-2-6 2 2-6-6-2 6-2-2-6 6 2z" fill="#ffe6a0"/>
      <circle cx="30" cy="58" r="3" fill="#ffd27a"/><circle cx="52" cy="44" r="2.5" fill="#ffd27a"/><circle cx="74" cy="36" r="2" fill="#ffe8b0"/>
    `
  },
  {
    id: 'flame_pike', name: 'Flame Pike', suit: 'ember', type: 'Attack', cost: 2,
    text: 'Deal 7 damage.', kindleText: 'Kindle: apply 2 Burn damage.',
    effect: { damage: 7 }, kindle: { bonusBurn: 2 },
    art: (c) => `
      <defs>
        <linearGradient id="${c}p" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#7a2a10"/><stop offset="100%" stop-color="#d8a060"/></linearGradient>
        <linearGradient id="${c}f" x1="0.5" y1="1" x2="0.5" y2="0"><stop offset="0%" stop-color="#ff7a2a"/><stop offset="100%" stop-color="#fff0a0"/></linearGradient>
      </defs>
      <rect width="120" height="90" rx="8" fill="#24100a"/>
      <path d="M58 82 L58 28 L62 28 L62 82 Z" fill="url(#${c}p)"/>
      <path d="M52 34 L60 10 L68 34 Z" fill="#d8d0c8"/>
      <path d="M55 34 L60 16 L65 34 Z" fill="#ffe8d0"/>
      <path d="M60 40 C50 35, 46 22, 56 12 C54 24, 60 26, 64 18 C72 28, 70 38, 60 40Z" fill="url(#${c}f)"/>
      <path d="M60 36 C54 32, 53 24, 58 18 C58 26, 62 28, 63 22 C67 30, 66 35, 60 36Z" fill="#fff6c0"/>
      <path d="M30 70 L45 62 L42 66 L55 58" stroke="#ff8a40" stroke-width="2" fill="none" opacity=".7"/>
      <path d="M90 70 L75 62 L78 66 L65 58" stroke="#ff8a40" stroke-width="2" fill="none" opacity=".7"/>
      <circle cx="60" cy="70" r="8" fill="none" stroke="#d8a060" stroke-width="2"/>
    `
  },
  {
    id: 'searing_brand', name: 'Searing Brand', suit: 'ember', type: 'Spell', cost: 2,
    text: 'Deal 3 damage. Gain 1 Crown Charge.', kindleText: 'Kindle: +2 damage.',
    effect: { damage: 3, crown: 1 }, kindle: { damage: 2 },
    art: (c) => `
      <defs><radialGradient id="${c}r" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffd080"/><stop offset="100%" stop-color="#a02000"/></radialGradient></defs>
      <rect width="120" height="90" rx="8" fill="#1f0c08"/>
      <circle cx="60" cy="45" r="28" fill="url(#${c}r)" opacity=".25"/>
      <circle cx="60" cy="45" r="20" fill="none" stroke="#ff8a3a" stroke-width="3"/>
      <circle cx="60" cy="45" r="10" fill="none" stroke="#ffc060" stroke-width="2"/>
      <path d="M60 15 L60 25 M60 65 L60 75 M30 45 L40 45 M80 45 L90 45 M38 23 L45 30 M75 60 L82 67 M82 23 L75 30 M45 60 L38 67" stroke="#ffb060" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M55 50 L60 38 L65 50 L60 46 Z" fill="#fff0b0"/>
      <path d="M20 78 C35 72, 45 76, 60 70 C75 64, 90 68, 100 60" fill="none" stroke="#ff5a20" stroke-width="2" opacity=".5"/>
    `
  },
  {
    id: 'ashen_bulwark', name: 'Ashen Bulwark', suit: 'ember', type: 'Ward', cost: 1,
    text: 'Gain 5 Ward.', kindleText: 'Kindle: gain +2 Ward.',
    effect: { ward: 5 }, kindle: { ward: 2 },
    art: (c) => `
      <defs><linearGradient id="${c}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#b09070"/><stop offset="100%" stop-color="#4a3028"/></linearGradient></defs>
      <rect width="120" height="90" rx="8" fill="#1a1210"/>
      <path d="M60 12 L90 24 L90 48 C90 64 76 76 60 82 C44 76 30 64 30 48 L30 24 Z" fill="url(#${c}s)" stroke="#d8b088" stroke-width="2"/>
      <path d="M60 20 L82 30 L82 48 C82 60 72 70 60 75 C48 70 38 60 38 48 L38 30 Z" fill="#3a2620" stroke="#8a6050" stroke-width="1.5"/>
      <path d="M60 32 C54 38, 52 46, 58 52 C57 46, 60 44, 62 40 C66 46, 65 52, 60 56 C66 54, 70 48, 68 40 C66 34, 62 32, 60 32Z" fill="#ff7a3a"/>
      <path d="M60 40 C58 44, 58 48, 60 50 C62 48, 63 44, 60 40Z" fill="#ffd080"/>
    `
  },
  {
    id: 'cinder_reliquary', name: 'Cinder Reliquary', suit: 'ember', type: 'Relic', cost: 2,
    text: 'Relic: at end of your turn, deal 2 damage to the foe.', kindleText: 'Kindle: deal 2 damage now.',
    effect: { relic: { id: 'cinder_reliquary', name: 'Cinder Reliquary', suit: 'ember', trigger: 'end', damage: 2, desc: 'End of turn: deal 2 damage.' } },
    kindle: { damage: 2 },
    art: (c) => `
      <defs><radialGradient id="${c}l" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="#ffcc66"/><stop offset="100%" stop-color="#802000"/></radialGradient></defs>
      <rect width="120" height="90" rx="8" fill="#1a0e0a"/>
      <path d="M45 70 L40 35 L50 28 L60 22 L70 28 L80 35 L75 70 Z" fill="#5a3020" stroke="#d0a070" stroke-width="2"/>
      <path d="M50 65 L47 40 L60 32 L73 40 L70 65 Z" fill="url(#${c}l)" opacity=".8"/>
      <rect x="42" y="68" width="36" height="6" rx="2" fill="#8a5a3a" stroke="#d0a070" stroke-width="1"/>
      <rect x="52" y="18" width="16" height="5" rx="2" fill="#8a5a3a"/>
      <path d="M60 38 C56 44, 55 50, 58 56 C57 50, 60 48, 62 44 C66 50, 64 56, 60 60 C66 56, 70 48, 66 42 C64 38, 62 38, 60 38Z" fill="#ffe0a0"/>
      <circle cx="30" cy="25" r="2" fill="#ffb060" opacity=".7"/><circle cx="90" cy="55" r="1.5" fill="#ffb060" opacity=".6"/>
    `
  },
  {
    id: 'frostbite', name: 'Frostbite', suit: 'frost', type: 'Attack', cost: 1,
    text: 'Deal 3 damage. Chill 1.', kindleText: 'Kindle: +2 damage.',
    effect: { damage: 3, chill: 1 }, kindle: { damage: 2 },
    art: (c) => `
      <defs><linearGradient id="${c}i" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e8f8ff"/><stop offset="100%" stop-color="#3a90d8"/></linearGradient></defs>
      <rect width="120" height="90" rx="8" fill="#081828"/>
      <path d="M60 10 L68 35 L92 30 L72 48 L85 72 L60 58 L35 72 L48 48 L28 30 L52 35 Z" fill="url(#${c}i)" stroke="#b8e8ff" stroke-width="1.5"/>
      <path d="M60 24 L64 40 L78 38 L68 48 L74 62 L60 54 L46 62 L52 48 L42 38 L56 40 Z" fill="#d8f4ff" opacity=".7"/>
      <circle cx="60" cy="46" r="5" fill="#ffffff"/>
      <path d="M20 18 L26 24 M94 18 L88 24 M20 78 L26 72 M94 78 L88 72" stroke="#a0d8ff" stroke-width="2" stroke-linecap="round"/>
      <circle cx="25" cy="50" r="1.5" fill="#c0e8ff"/><circle cx="95" cy="50" r="1.5" fill="#c0e8ff"/>
    `
  },
  {
    id: 'ice_lance', name: 'Ice Lance', suit: 'frost', type: 'Attack', cost: 2,
    text: 'Deal 8 damage.', kindleText: 'Kindle: Chill foe (-1 mana next turn).',
    effect: { damage: 8 }, kindle: { chill: 1 },
    art: (c) => `
      <defs><linearGradient id="${c}l" x1="0" y1="0.5" x2="1" y2="0.5"><stop offset="0%" stop-color="#a0d8ff" stop-opacity="0"/><stop offset="50%" stop-color="#d8f4ff"/><stop offset="100%" stop-color="#60b0f0"/></linearGradient></defs>
      <rect width="120" height="90" rx="8" fill="#071828"/>
      <path d="M15 65 L85 25 L95 28 L90 38 L20 78 Z" fill="url(#${c}l)" stroke="#c8eeff" stroke-width="1.5"/>
      <path d="M30 58 L80 30" stroke="#ffffff" stroke-width="2" opacity=".8"/>
      <path d="M85 25 L105 15 L95 28 Z" fill="#e8f8ff" stroke="#a0d8ff"/>
      <path d="M25 55 L15 50 M35 48 L28 40 M50 40 L45 30 M65 32 L62 22" stroke="#9ad8ff" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="22" cy="68" r="3" fill="#b8e8ff" opacity=".5"/><circle cx="38" cy="60" r="2" fill="#b8e8ff" opacity=".4"/>
      <path d="M70 60 L78 55 L82 62 L74 67 Z" fill="#8acaee" opacity=".5"/>
    `
  },
  {
    id: 'glacial_ward', name: 'Glacial Ward', suit: 'frost', type: 'Ward', cost: 2,
    text: 'Gain 7 Ward.', kindleText: 'Kindle: gain +3 Ward.',
    effect: { ward: 7 }, kindle: { ward: 3 },
    art: (c) => `
      <defs><linearGradient id="${c}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#d8f4ff"/><stop offset="100%" stop-color="#3a78b8"/></linearGradient></defs>
      <rect width="120" height="90" rx="8" fill="#081a2a"/>
      <path d="M60 12 L88 24 L88 50 C88 66 75 77 60 84 C45 77 32 66 32 50 L32 24 Z" fill="url(#${c}w)" fill-opacity=".25" stroke="#a8dcff" stroke-width="2.5"/>
      <path d="M60 22 L78 31 L78 50 C78 61 70 70 60 75 C50 70 42 61 42 50 L42 31 Z" fill="#b8e8ff" fill-opacity=".15" stroke="#d8f4ff" stroke-width="1"/>
      <path d="M60 30 L60 62 M46 46 L74 46 M50 34 L70 58 M70 34 L50 58" stroke="#e8f8ff" stroke-width="2" stroke-linecap="round"/>
      <circle cx="60" cy="46" r="5" fill="none" stroke="#e8f8ff" stroke-width="1.5"/>
      <path d="M24 70 L34 64 L30 74 Z" fill="#8ac8f0" opacity=".5"/><path d="M96 20 L86 26 L90 16 Z" fill="#8ac8f0" opacity=".5"/>
    `
  },
  {
    id: 'winters_edict', name: "Winter's Edict", suit: 'frost', type: 'Spell', cost: 3,
    text: 'Deal 4 damage. Gain 6 Ward. Chill 1.', kindleText: 'Kindle: draw 1 card.',
    effect: { damage: 4, ward: 6, chill: 1 }, kindle: { draw: 1 },
    art: (c) => `
      <defs><radialGradient id="${c}e" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#e8f8ff"/><stop offset="100%" stop-color="#2060a0" stop-opacity="0"/></radialGradient></defs>
      <rect width="120" height="90" rx="8" fill="#091a2c"/>
      <ellipse cx="60" cy="46" rx="40" ry="30" fill="url(#${c}e)" opacity=".6"/>
      <path d="M60 12 L60 78 M26 46 L94 46 M36 22 L84 70 M84 22 L36 70" stroke="#b8e4ff" stroke-width="2"/>
      <path d="M60 20 L54 28 L60 26 L66 28 Z M60 72 L54 64 L60 66 L66 64 Z M34 46 L42 40 L40 46 L42 52 Z M86 46 L78 40 L80 46 L78 52 Z" fill="#e8f8ff"/>
      <circle cx="60" cy="46" r="8" fill="#d0f0ff" opacity=".9"/>
      <circle cx="60" cy="46" r="4" fill="#ffffff"/>
      <circle cx="28" cy="20" r="2" fill="#c8eeff"/><circle cx="92" cy="72" r="2" fill="#c8eeff"/><circle cx="92" cy="20" r="1.5" fill="#c8eeff"/>
    `
  },
  {
    id: 'frozen_mirror', name: 'Frozen Mirror', suit: 'frost', type: 'Relic', cost: 2,
    text: 'Relic: at start of your turn, gain 2 Ward.', kindleText: 'Kindle: gain 3 Ward now.',
    effect: { relic: { id: 'frozen_mirror', name: 'Frozen Mirror', suit: 'frost', trigger: 'start', ward: 2, desc: 'Start of turn: gain 2 Ward.' } },
    kindle: { ward: 3 },
    art: (c) => `
      <defs><linearGradient id="${c}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e8f8ff"/><stop offset="50%" stop-color="#78b8e8"/><stop offset="100%" stop-color="#d0ecff"/></linearGradient></defs>
      <rect width="120" height="90" rx="8" fill="#0a1a2a"/>
      <ellipse cx="60" cy="45" rx="26" ry="34" fill="url(#${c}m)" fill-opacity=".25" stroke="#b8e0f8" stroke-width="2.5"/>
      <ellipse cx="60" cy="45" rx="20" ry="28" fill="#a8d8f8" fill-opacity=".15" stroke="#d8f0ff" stroke-width="1"/>
      <path d="M48 25 L72 55 M48 40 L62 60 M58 25 L72 42" stroke="#ffffff" stroke-width="1.5" opacity=".5" stroke-linecap="round"/>
      <path d="M60 11 L60 6 M60 84 L60 79 M34 45 L28 45 M92 45 L86 45" stroke="#c8e8ff" stroke-width="2" stroke-linecap="round"/>
      <path d="M42 18 L38 14 M78 18 L82 14 M42 72 L38 76 M78 72 L82 76" stroke="#a8d8f8" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="54" cy="38" r="3" fill="#ffffff" opacity=".6"/>
    `
  },
  {
    id: 'thorn_volley', name: 'Thorn Volley', suit: 'briar', type: 'Attack', cost: 1,
    text: 'Deal 2 damage 3 times.', kindleText: 'Kindle: +1 more hit (4 total).',
    effect: { damage: 2, hits: 3 }, kindle: { extraHits: 1 },
    art: (c) => `
      <rect width="120" height="90" rx="8" fill="#101a10"/>
      <path d="M15 30 L55 42 M15 45 L55 48 M15 60 L55 54" stroke="#7a5a30" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M55 42 L75 38 L72 42 L85 40 L72 44 L75 48 L55 42Z" fill="#8adc60" stroke="#5a9a3a"/>
      <path d="M55 48 L78 46 L74 50 L88 50 L74 52 L78 56 L55 48Z" fill="#7acc58" stroke="#5a9a3a"/>
      <path d="M55 54 L75 54 L72 58 L85 60 L72 60 L75 64 L55 54Z" fill="#6abc50" stroke="#5a9a3a"/>
      <path d="M35 28 L38 22 L41 28 M40 43 L43 37 L46 43 M30 58 L33 52 L36 58" stroke="#9a6a3a" stroke-width="1.5" fill="none"/>
      <circle cx="95" cy="48" r="10" fill="none" stroke="#a0e070" stroke-width="1" opacity=".5"/>
      <circle cx="95" cy="48" r="2" fill="#c8f0a0" opacity=".7"/>
    `
  },
  {
    id: 'vine_snare', name: 'Vine Snare', suit: 'briar', type: 'Spell', cost: 2,
    text: 'Deal 2 damage. Gain 5 Ward.', kindleText: 'Kindle: +2 Ward and +1 damage.',
    effect: { damage: 2, ward: 5 }, kindle: { ward: 2, damage: 1 },
    art: (c) => `
      <rect width="120" height="90" rx="8" fill="#0f1a10"/>
      <path d="M20 75 C30 55, 25 40, 40 30 C55 20, 70 25, 80 15" fill="none" stroke="#6a9a40" stroke-width="4" stroke-linecap="round"/>
      <path d="M100 75 C90 55, 95 40, 80 30 C65 20, 50 25, 40 15" fill="none" stroke="#5a8a38" stroke-width="4" stroke-linecap="round"/>
      <path d="M35 65 C45 50, 55 55, 60 40 C65 55, 75 50, 85 65" fill="none" stroke="#88c850" stroke-width="3" stroke-linecap="round"/>
      <path d="M38 35 L32 28 L40 30 Z M55 22 L52 14 L60 18 Z M82 35 L90 28 L82 30 Z M45 58 L38 60 L42 52 Z M75 58 L82 60 L78 52 Z" fill="#7aca50"/>
      <circle cx="60" cy="45" r="6" fill="#4a7a30" stroke="#a0e060" stroke-width="1.5"/>
      <path d="M57 45 L60 40 L63 45 L60 50 Z" fill="#c8f0a0"/>
    `
  },
  {
    id: 'verdant_bloom', name: 'Verdant Bloom', suit: 'briar', type: 'Spell', cost: 2,
    text: 'Heal 5 HP. Draw 1 card.', kindleText: 'Kindle: heal +2 more.',
    effect: { heal: 5, draw: 1 }, kindle: { heal: 2 },
    art: (c) => `
      <defs><radialGradient id="${c}b" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#d8ffb0"/><stop offset="100%" stop-color="#40a030" stop-opacity="0"/></radialGradient></defs>
      <rect width="120" height="90" rx="8" fill="#101c10"/>
      <ellipse cx="60" cy="48" rx="35" ry="28" fill="url(#${c}b)" opacity=".7"/>
      <path d="M60 72 L60 40" stroke="#6a9a40" stroke-width="3" stroke-linecap="round"/>
      <path d="M60 55 C48 50, 40 52, 34 44 C46 42, 54 42, 60 48" fill="#7aca58"/>
      <path d="M60 58 C72 52, 80 54, 86 46 C74 44, 66 46, 60 50" fill="#68ba48"/>
      <ellipse cx="60" cy="32" rx="8" ry="12" fill="#a8e870"/>
      <ellipse cx="48" cy="38" rx="8" ry="11" fill="#90d860" transform="rotate(-30 48 38)"/>
      <ellipse cx="72" cy="38" rx="8" ry="11" fill="#90d860" transform="rotate(30 72 38)"/>
      <ellipse cx="52" cy="26" rx="7" ry="10" fill="#b8f080" transform="rotate(-15 52 26)"/>
      <ellipse cx="68" cy="26" rx="7" ry="10" fill="#b8f080" transform="rotate(15 68 26)"/>
      <circle cx="60" cy="34" r="5" fill="#ffe888"/>
      <circle cx="60" cy="34" r="2.5" fill="#fff8c0"/>
      <path d="M25 70 Q30 60 25 55 M95 70 Q90 60 95 55" stroke="#8aca60" stroke-width="1.5" fill="none"/>
    `
  },
  {
    id: 'thornheart_idol', name: 'Thornheart Idol', suit: 'briar', type: 'Relic', cost: 2,
    text: 'Relic: at end of your turn, heal 2 HP.', kindleText: 'Kindle: heal 3 HP now.',
    effect: { relic: { id: 'thornheart_idol', name: 'Thornheart Idol', suit: 'briar', trigger: 'end', heal: 2, desc: 'End of turn: heal 2 HP.' } },
    kindle: { heal: 3 },
    art: (c) => `
      <defs><radialGradient id="${c}h" cx="50%" cy="45%" r="45%"><stop offset="0%" stop-color="#c8f0a0"/><stop offset="100%" stop-color="#306820"/></radialGradient></defs>
      <rect width="120" height="90" rx="8" fill="#101a10"/>
      <path d="M60 70 C40 60, 30 45, 35 32 C40 20, 52 18, 60 28 C68 18, 80 20, 85 32 C90 45, 80 60, 60 70Z" fill="url(#${c}h)" stroke="#90d060" stroke-width="2"/>
      <path d="M60 62 C46 54, 38 44, 42 34 C45 26, 54 26, 60 34 C66 26, 75 26, 78 34 C82 44, 74 54, 60 62Z" fill="#3a7a28" opacity=".6"/>
      <path d="M42 28 L36 22 M78 28 L84 22 M35 42 L28 40 M85 42 L92 40 M45 58 L40 64 M75 58 L80 64" stroke="#8a6030" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="53" cy="40" r="2.5" fill="#e8ffd0"/><circle cx="67" cy="40" r="2.5" fill="#e8ffd0"/>
      <path d="M54 50 Q60 54 66 50" fill="none" stroke="#d8f8b0" stroke-width="1.5" stroke-linecap="round"/>
    `
  },
  {
    id: 'star_bolt', name: 'Star Bolt', suit: 'aether', type: 'Attack', cost: 1,
    text: 'Deal 4 damage.', kindleText: 'Kindle: draw 1 card.',
    effect: { damage: 4 }, kindle: { draw: 1 },
    art: (c) => `
      <defs><linearGradient id="${c}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f0e0ff"/><stop offset="100%" stop-color="#9060d8"/></linearGradient></defs>
      <rect width="120" height="90" rx="8" fill="#140e22"/>
      <path d="M20 70 L75 30" stroke="url(#${c}s)" stroke-width="4" stroke-linecap="round"/>
      <path d="M25 65 L70 35" stroke="#f8f0ff" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>
      <path d="M78 18l4 10 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1 4-10z" fill="#f0d8ff" stroke="#d0a8ff"/>
      <path d="M78 26l2 5 5 .5-4 3.5 1.5 5-4.5-3-4.5 3 1.5-5-4-3.5 5-.5 2-5z" fill="#ffffff"/>
      <circle cx="35" cy="25" r="1.5" fill="#e8d0ff"/><circle cx="95" cy="60" r="2" fill="#e8d0ff"/><circle cx="50" cy="75" r="1" fill="#e8d0ff"/>
      <circle cx="25" cy="50" r="1" fill="#c8a8f0"/><circle cx="100" cy="35" r="1.5" fill="#c8a8f0"/>
    `
  },
  {
    id: 'astral_sigil', name: 'Astral Sigil', suit: 'aether', type: 'Spell', cost: 2,
    text: 'Draw 2 cards. Gain 1 Crown Charge.', kindleText: 'Kindle: gain 1 mana this turn.',
    effect: { draw: 2, crown: 1 }, kindle: { manaNow: 1 },
    art: (c) => `
      <defs><radialGradient id="${c}a" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#f0e0ff"/><stop offset="100%" stop-color="#6030a0" stop-opacity="0"/></radialGradient></defs>
      <rect width="120" height="90" rx="8" fill="#140e24"/>
      <ellipse cx="60" cy="45" rx="34" ry="30" fill="url(#${c}a)" opacity=".7"/>
      <circle cx="60" cy="45" r="24" fill="none" stroke="#c8a0f0" stroke-width="1.5"/>
      <circle cx="60" cy="45" r="16" fill="none" stroke="#e0c8ff" stroke-width="1"/>
      <path d="M60 21 L60 69 M36 45 L84 45" stroke="#b090e0" stroke-width="1" opacity=".7"/>
      <path d="M60 25 L65 40 L80 45 L65 50 L60 65 L55 50 L40 45 L55 40 Z" fill="none" stroke="#e8d8ff" stroke-width="1.5"/>
      <circle cx="60" cy="45" r="4" fill="#f0e0ff"/>
      <circle cx="60" cy="21" r="2.5" fill="#d8c0ff"/><circle cx="60" cy="69" r="2.5" fill="#d8c0ff"/>
      <circle cx="36" cy="45" r="2.5" fill="#d8c0ff"/><circle cx="84" cy="45" r="2.5" fill="#d8c0ff"/>
      <path d="M20 18 L23 24 L29 24 L24 28 L26 34 L20 30 L14 34 L16 28 L11 24 L17 24 Z" fill="#c8a8f0" opacity=".6" transform="scale(.5) translate(10,10)"/>
    `
  },
  {
    id: 'veil_of_motes', name: 'Veil of Motes', suit: 'aether', type: 'Ward', cost: 1,
    text: 'Gain 4 Ward. Draw 1 card.', kindleText: 'Kindle: +2 Ward.',
    effect: { ward: 4, draw: 1 }, kindle: { ward: 2 },
    art: (c) => `
      <defs><linearGradient id="${c}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#d8c0ff" stop-opacity=".8"/><stop offset="100%" stop-color="#6040a0" stop-opacity=".2"/></linearGradient></defs>
      <rect width="120" height="90" rx="8" fill="#140f22"/>
      <path d="M25 15 Q40 25 60 15 Q80 25 95 15 L95 65 Q80 75 60 65 Q40 75 25 65 Z" fill="url(#${c}v)" stroke="#c8a8f0" stroke-width="1.5"/>
      <path d="M35 25 Q60 35 85 25 M35 45 Q60 55 85 45" fill="none" stroke="#e8d8ff" stroke-width="1" opacity=".5"/>
      <circle cx="45" cy="35" r="2" fill="#fff0c0"/><circle cx="70" cy="30" r="1.5" fill="#fff0c0"/><circle cx="60" cy="50" r="2.5" fill="#fff0c0"/>
      <circle cx="38" cy="55" r="1.5" fill="#ffe8a0"/><circle cx="78" cy="55" r="1.8" fill="#ffe8a0"/><circle cx="55" cy="22" r="1" fill="#fff0c0"/>
      <path d="M58 38 L60 32 L62 38 L68 40 L62 42 L60 48 L58 42 L52 40 Z" fill="#f8f0ff" opacity=".8"/>
    `
  },
  {
    id: 'oracle_prism', name: 'Oracle Prism', suit: 'aether', type: 'Relic', cost: 3,
    text: 'Relic: at start of your turn, draw 1 card.', kindleText: 'Kindle: draw 1 card now.',
    effect: { relic: { id: 'oracle_prism', name: 'Oracle Prism', suit: 'aether', trigger: 'start', draw: 1, desc: 'Start of turn: draw 1 card.' } },
    kindle: { draw: 1 },
    art: (c) => `
      <defs>
        <linearGradient id="${c}p1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f0e0ff" stop-opacity=".9"/><stop offset="100%" stop-color="#8060c8" stop-opacity=".4"/></linearGradient>
        <linearGradient id="${c}r1" x1="0" y1="0.5" x2="1" y2="0.5"><stop offset="0%" stop-color="#ffb0b0"/><stop offset="33%" stop-color="#ffe8a0"/><stop offset="66%" stop-color="#a0f0c0"/><stop offset="100%" stop-color="#a0c8ff"/></linearGradient>
      </defs>
      <rect width="120" height="90" rx="8" fill="#120e20"/>
      <path d="M20 55 L60 55" stroke="#d8c8f0" stroke-width="2" opacity=".7"/>
      <path d="M60 20 L90 65 L30 65 Z" fill="url(#${c}p1)" stroke="#d8c8ff" stroke-width="2"/>
      <path d="M60 30 L80 60 L40 60 Z" fill="#c0a8e8" fill-opacity=".2" stroke="#e8e0ff" stroke-width="1"/>
      <path d="M70 45 L105 35 M70 48 L108 48 M70 51 L105 60" stroke="url(#${c}r1)" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="25" cy="30" r="1.5" fill="#e8d8ff"/><circle cx="100" cy="75" r="2" fill="#e8d8ff"/><circle cx="15" cy="70" r="1" fill="#c8b0f0"/>
    `
  },
];

for (const card of CARDS) {
  card.desc = card.text;
  card.kindleDesc = card.kindleText.replace(/^Kindle:\s*/i, '');
}

export function getCardDef(id) {
  return CARDS.find(c => c.id === id);
}

export function makeCardInstance(def, rng) {
  return { uid: `c-${def.id}-${Math.floor(rng() * 1e9).toString(36)}`, defId: def.id };
}

export function buildDeck(defIds, rng) {
  // defIds is array of card def ids (with duplicates allowed)
  const cards = defIds.map(id => makeCardInstance(getCardDef(id), rng));
  // simple shuffle
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export const STARTER_DECK = [
  'cinder_lash', 'cinder_lash',
  'flame_pike',
  'ashen_bulwark',
  'frostbite',
  'ice_lance',
  'glacial_ward',
  'thorn_volley',
  'vine_snare',
  'verdant_bloom',
  'star_bolt',
  'astral_sigil',
  'veil_of_motes',
  'searing_brand',
];

export const ENEMY_DECK = [
  'cinder_lash', 'cinder_lash',
  'flame_pike',
  'searing_brand',
  'ashen_bulwark',
  'frostbite',
  'ice_lance',
  'glacial_ward',
  'winters_edict',
  'thorn_volley',
  'vine_snare',
  'verdant_bloom',
  'star_bolt',
  'astral_sigil',
  'veil_of_motes',
  'thornheart_idol',
];
