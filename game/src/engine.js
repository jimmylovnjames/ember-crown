import { CARDS, SUIT_ORDER, STARTER_DECK, ENEMY_DECK, getCardDef, buildDeck } from './cards.js';
import { createRng, clamp } from './random.js';

const MAX_HP = 30;
const MAX_MANA_CAP = 6;
const HAND_LIMIT = 7;
const MAX_RELICS = 2;
const CROWN_MAX = 5;

function makeActor(name, deckIds, rng) {
  return {
    name,
    hp: MAX_HP,
    maxHp: MAX_HP,
    ward: 0,
    mana: 0,
    maxMana: 3,
    deck: buildDeck(deckIds, rng),
    hand: [],
    discard: [],
    relics: [], // { uid, defId }
    chill: 0, // mana reduction next turn
  };
}

function drawCards(state, actor, n, logTag) {
  const drawn = [];
  for (let i = 0; i < n; i++) {
    if (actor.hand.length >= HAND_LIMIT) {
      state.log.push(`${actor.name}'s hand is full.`);
      break;
    }
    if (actor.deck.length === 0) {
      if (actor.discard.length === 0) break;
      actor.deck = shuffleWith(state.rng, actor.discard);
      actor.discard = [];
      state.log.push(`${actor.name} reshuffles the ash pile.`);
    }
    const card = actor.deck.shift();
    actor.hand.push(card);
    drawn.push(card);
  }
  if (drawn.length && logTag) state.log.push(`${actor.name} draws ${drawn.length}.`);
  return drawn;
}

function shuffleWith(rng, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function dealDamage(target, amount) {
  let remaining = amount;
  let wardLost = 0;
  let hpLost = 0;
  if (target.ward > 0) {
    wardLost = Math.min(target.ward, remaining);
    target.ward -= wardLost;
    remaining -= wardLost;
  }
  if (remaining > 0) {
    hpLost = Math.min(target.hp, remaining);
    target.hp -= hpLost;
  }
  return { wardLost, hpLost, total: amount };
}

function heal(actor, amount) {
  const before = actor.hp;
  actor.hp = clamp(actor.hp + amount, 0, actor.maxHp);
  return actor.hp - before;
}

function addWard(actor, amount) {
  actor.ward += amount;
  return amount;
}

function currentAspect(state) {
  return SUIT_ORDER[(state.turnNumber - 1) % SUIT_ORDER.length];
}

function aspectName(aspect) {
  return aspect.charAt(0).toUpperCase() + aspect.slice(1);
}

function ensureRelicRoom(actor) {
  return actor.relics.length < MAX_RELICS;
}

function applyRelicTrigger(state, actor, opponent, trigger) {
  for (const r of actor.relics) {
    const def = getCardDef(r.defId);
    const relic = def.effect.relic;
    if (!relic || relic.trigger !== trigger) continue;
    if (relic.damage) {
      const res = dealDamage(opponent, relic.damage);
      state.log.push(`${def.name} sparks: ${res.total} damage to ${opponent.name}.`);
      if (actor === state.player) state.stats.damageDealt += res.hpLost + res.wardLost;
      state.animations.push({ type: 'damage', target: opponent === state.player ? 'player' : 'enemy', amount: res.total });
    }
    if (relic.ward) {
      addWard(actor, relic.ward);
      state.log.push(`${def.name} glimmers: +${relic.ward} Ward.`);
      state.animations.push({ type: 'ward', target: actor === state.player ? 'player' : 'enemy', amount: relic.ward });
    }
    if (relic.heal) {
      const healed = heal(actor, relic.heal);
      if (healed > 0) state.log.push(`${def.name} blooms: +${healed} HP.`);
      if (healed > 0) state.animations.push({ type: 'heal', target: actor === state.player ? 'player' : 'enemy', amount: healed });
    }
    if (relic.draw) {
      drawCards(state, actor, relic.draw, false);
      state.log.push(`${def.name} reveals: draw ${relic.draw}.`);
      state.animations.push({ type: 'draw', target: actor === state.player ? 'player' : 'enemy', amount: relic.draw });
    }
  }
}

function applyEffect(state, actor, opponent, effect, sourceName, isPlayer, options = {}) {
  // effect may contain: damage, hits, ward, heal, draw, chill, crown, manaNow, relic, bonusBurn, extraHits
  const hits = effect.hits || 1;
  const extraHits = options.extraHits || 0;
  const totalHits = hits + extraHits;
  const damagePerHit = (effect.damage || 0) + (options.bonusDamage || 0);
  if (damagePerHit > 0) {
    for (let i = 0; i < totalHits; i++) {
      const res = dealDamage(opponent, damagePerHit);
      if (isPlayer) state.stats.damageDealt += res.hpLost + res.wardLost;
      state.animations.push({ type: 'damage', target: isPlayer ? 'enemy' : 'player', amount: damagePerHit });
    }
    const total = damagePerHit * totalHits;
    state.log.push(`${sourceName} deals ${total} damage${totalHits > 1 ? ` (${totalHits} hits)` : ''}.`);
  }
  // bonusBurn from kindle on Flame Pike: add extra flat damage as "burn burst"
  if (effect.bonusBurn) {
    const res = dealDamage(opponent, effect.bonusBurn);
    if (isPlayer) state.stats.damageDealt += res.hpLost + res.wardLost;
    state.animations.push({ type: 'damage', target: isPlayer ? 'enemy' : 'player', amount: effect.bonusBurn });
    state.log.push(`${sourceName} sears for +${effect.bonusBurn} bonus damage.`);
  }
  if (effect.ward) {
    addWard(actor, effect.ward);
    state.log.push(`${sourceName} grants ${effect.ward} Ward.`);
    state.animations.push({ type: 'ward', target: isPlayer ? 'player' : 'enemy', amount: effect.ward });
  }
  if (effect.heal) {
    const healed = heal(actor, effect.heal);
    if (healed > 0) {
      state.log.push(`${sourceName} restores ${healed} HP.`);
      state.animations.push({ type: 'heal', target: isPlayer ? 'player' : 'enemy', amount: healed });
    }
  }
  if (effect.draw) {
    drawCards(state, actor, effect.draw, false);
    state.log.push(`${sourceName} draws ${effect.draw} card${effect.draw > 1 ? 's' : ''}.`);
  }
  if (effect.chill) {
    opponent.chill = (opponent.chill || 0) + effect.chill;
    state.log.push(`${opponent.name} is chilled (-${effect.chill} mana next turn).`);
  }
  if (effect.crown && isPlayer) {
    gainCrown(state, effect.crown);
  }
  if (effect.manaNow) {
    actor.mana += effect.manaNow;
    state.log.push(`${actor.name} gains ${effect.manaNow} mana.`);
  }
  if (effect.relic) {
    if (ensureRelicRoom(actor)) {
      actor.relics.push({ uid: `r-${effect.relic.id}-${Math.floor(state.rng() * 1e9).toString(36)}`, defId: effect.relic.id });
      state.log.push(`${actor.name} anchors ${effect.relic.name}.`);
    } else {
      // replace oldest relic
      const old = actor.relics.shift();
      const oldDef = getCardDef(old.defId);
      actor.discard.push(old);
      state.log.push(`${oldDef.name} fades to make room.`);
      actor.relics.push({ uid: `r-${effect.relic.id}-${Math.floor(state.rng() * 1e9).toString(36)}`, defId: effect.relic.id });
      state.log.push(`${actor.name} anchors ${effect.relic.name}.`);
    }
  }
}

function gainCrown(state, amount) {
  const before = state.crown;
  state.crown = clamp(state.crown + amount, 0, CROWN_MAX);
  const gained = state.crown - before;
  if (gained > 0) state.log.push(`Crown Charge +${gained} (${state.crown}/${CROWN_MAX}).`);
  return gained;
}

function checkWinner(state) {
  if (state.enemy.hp <= 0 && state.player.hp <= 0) {
    state.winner = 'player'; // favor player on tie
    state.phase = 'win';
  } else if (state.enemy.hp <= 0) {
    state.winner = 'player';
    state.phase = 'win';
  } else if (state.player.hp <= 0) {
    state.winner = 'enemy';
    state.phase = 'loss';
  }
  if (state.phase === 'win' || state.phase === 'loss') {
    finalizeScore(state);
  }
}

function finalizeScore(state) {
  const base = state.winner === 'player' ? 500 : 100;
  const hpBonus = state.player.hp * 8;
  const dmgBonus = state.stats.damageDealt * 4;
  const kindleBonus = state.stats.kindles * 25;
  const turnPenalty = Math.max(0, (state.turnNumber - 6) * 10);
  const crownBonus = state.crown * 15;
  const relicBonus = state.player.relics.length * 20;
  const total = Math.max(0, base + hpBonus + dmgBonus + kindleBonus + crownBonus + relicBonus - turnPenalty);
  state.stats.finalScore = total;
  state.stats.grade = total >= 900 ? 'S' : total >= 700 ? 'A' : total >= 500 ? 'B' : 'C';
}

function canPlay(state, actor, cardInst) {
  if (state.phase !== 'player' && actor === state.player) return false;
  const def = getCardDef(cardInst.defId);
  return actor.mana >= def.cost;
}

export function playCard(state, handIndex, isPlayer = true) {
  if (state.phase !== 'player' || state.winner) return { ok: false, reason: 'Not your turn.' };
  const actor = state.player;
  const opponent = state.enemy;
  if (handIndex < 0 || handIndex >= actor.hand.length) return { ok: false, reason: 'Invalid card.' };
  const card = actor.hand[handIndex];
  const def = getCardDef(card.defId);
  if (actor.mana < def.cost) return { ok: false, reason: 'Not enough mana.' };

  state.animations = [];
  actor.hand.splice(handIndex, 1);
  actor.mana -= def.cost;
  state.stats.cardsPlayed += 1;

  const aspect = currentAspect(state);
  const kindled = def.suit === aspect;
  state.lastPlayed = { defId: def.id, by: 'player', kindled };
  state.log.push(`You play ${def.name}${kindled ? ' [KINDLED]' : ''}.`);

  if (kindled) {
    state.stats.kindles += 1;
    gainCrown(state, 1);
  }

  // apply base effect
  applyEffect(state, actor, opponent, def.effect, def.name, true, {});

  // apply kindle bonus (separate from base, additive)
  if (kindled && def.kindle) {
    // Handle kindle effects that modify base behavior specially
    const k = { ...def.kindle };
    // extraHits is handled as a flag for multi-hit cards
    const opts = {};
    if (k.extraHits) { opts.extraHits = k.extraHits; k.extraHits = 0; }
    if (k.bonusBurn) { /* handled in applyEffect via effect.bonusBurn only; support here too */ }
    // For kindle bonus damage on attacks that already dealt damage, apply as extra damage instance
    // but avoid double-counting when the card has no base damage (like relic kindle)
    const kindleEffect = {};
    if (k.damage) kindleEffect.damage = k.damage;
    if (k.ward) kindleEffect.ward = k.ward;
    if (k.heal) kindleEffect.heal = k.heal;
    if (k.draw) kindleEffect.draw = k.draw;
    if (k.chill) kindleEffect.chill = k.chill;
    if (k.crown) kindleEffect.crown = k.crown;
    if (k.manaNow) kindleEffect.manaNow = k.manaNow;
    if (k.bonusBurn) kindleEffect.bonusBurn = k.bonusBurn;
    // extra hits for thorn volley: add one more hit of base damage
    if (opts.extraHits && def.effect.damage) {
      kindleEffect.damage = (kindleEffect.damage || 0) + (def.effect.damage * opts.extraHits);
    }
    if (Object.keys(kindleEffect).length > 0) {
      state.log.push(`Kindle flares!`);
      applyEffect(state, actor, opponent, kindleEffect, `${def.name} (Kindle)`, true, {});
    }
  }

  // move to discard unless relic (relics stay in play as objects)
  if (def.type !== 'Relic') {
    actor.discard.push(card);
  } else {
    // relic card itself goes to discard; its active relic is tracked in actor.relics
    actor.discard.push(card);
  }

  checkWinner(state);
  return { ok: true, kindled, card: def };
}

export function triggerCrownSurge(state) {
  if (state.phase !== 'player' || state.winner) return { ok: false, reason: 'Not your turn.' };
  if (state.crown < CROWN_MAX) return { ok: false, reason: 'Crown not charged.' };
  state.animations = [];
  state.crown = 0;
  state.log.push('CROWN SURGE! The Ember Crown blazes.');
  const res = dealDamage(state.enemy, 7);
  state.stats.damageDealt += res.hpLost + res.wardLost;
  addWard(state.player, 4);
  state.animations.push({ type: 'crown', target: 'enemy', amount: 7 });
  state.animations.push({ type: 'ward', target: 'player', amount: 4 });
  state.lastPlayed = { defId: 'crown_surge', by: 'player', kindled: false, name: 'Crown Surge' };
  checkWinner(state);
  return { ok: true };
}

function startTurn(state, actor, isPlayer) {
  actor.maxMana = clamp(actor.maxMana + (state.turnNumber === 1 ? 0 : 1), 3, MAX_MANA_CAP);
  if (state.turnNumber === 1) actor.maxMana = 3;
  let mana = actor.maxMana;
  if (actor.chill > 0) {
    mana = Math.max(0, mana - actor.chill);
    state.log.push(`${actor.name} is chilled and loses ${actor.chill} mana.`);
    actor.chill = 0;
  }
  actor.mana = mana;
  actor.ward = Math.max(0, actor.ward - 0); // ward persists (design choice: persistent until hit)
  // Actually keep ward persistent; only reset on some designs. We'll keep it.
  applyRelicTrigger(state, actor, isPlayer ? state.enemy : state.player, 'start');
  drawCards(state, actor, 1, false);
}

function endTurnCleanup(state, actor, isPlayer) {
  applyRelicTrigger(state, actor, isPlayer ? state.enemy : state.player, 'end');
}

function scoreCardForAI(state, card, actor, opponent) {
  const def = getCardDef(card.defId);
  if (actor.mana < def.cost) return -999;
  const aspect = currentAspect(state);
  const kindled = def.suit === aspect;
  let score = def.cost * 2; // baseline mana efficiency
  const e = def.effect;
  const k = kindled ? (def.kindle || {}) : {};
  const dmg = (e.damage || 0) * (e.hits || 1) + (k.damage || 0) + (k.bonusBurn || 0) + ((k.extraHits || 0) * (e.damage || 0));
  const ward = (e.ward || 0) + (k.ward || 0);
  const healAmt = (e.heal || 0) + (k.heal || 0);
  const draw = (e.draw || 0) + (k.draw || 0);
  const crown = (e.crown || 0) + (kindled ? 1 : 0);

  // lethal check
  const effectiveDmg = Math.max(0, dmg - opponent.ward);
  if (effectiveDmg >= opponent.hp) score += 200;

  score += dmg * 3;
  if (opponent.ward > 0 && dmg > 0) score += Math.min(opponent.ward, dmg) * 1.5; // value breaking ward
  if (actor.hp < 12) score += ward * 2.5 + healAmt * 3;
  else score += ward * 1.6 + healAmt * 1.2;
  if (actor.hand.length <= 2) score += draw * 5;
  else score += draw * 3;
  score += crown * 6;
  if (kindled) score += 8;
  if (e.chill) score += 4;
  if (e.relic) {
    if (actor.relics.length < MAX_RELICS) score += 10;
    else score += 2;
  }
  // avoid overkill waste slightly
  if (dmg > opponent.hp + opponent.ward + 4) score -= 3;
  // prefer cheap cards when mana tight
  if (def.cost === 0) score += 1;
  return score;
}

function computeEnemyIntent(state) {
  const actor = state.enemy;
  const opponent = state.player;
  const aspect = currentAspect(state);
  // Simulate best card pick for preview
  let best = null;
  let bestScore = -999;
  for (const card of actor.hand) {
    const def = getCardDef(card.defId);
    if (actor.mana < def.cost) continue;
    const s = scoreCardForAI(state, card, actor, opponent);
    if (s > bestScore) { bestScore = s; best = { card, def, score: s }; }
  }
  if (!best) return { type: 'guard', label: 'Guarding', detail: 'No play', icon: 'ward' };
  const def = best.def;
  const kindled = def.suit === aspect;
  const e = def.effect;
  const k = kindled ? (def.kindle || {}) : {};
  const dmg = (e.damage || 0) * (e.hits || 1) + (k.damage || 0) + (k.bonusBurn || 0) + ((k.extraHits || 0) * (e.damage || 0));
  const ward = (e.ward || 0) + (k.ward || 0);
  if (dmg >= 8) return { type: 'attack', label: `Strike ${dmg}`, detail: def.name, icon: 'attack', dmg };
  if (dmg > 0 && ward > 0) return { type: 'mixed', label: `${dmg} dmg / ${ward} ward`, detail: def.name, icon: 'mixed', dmg, ward };
  if (dmg > 0) return { type: 'attack', label: `Attack ${dmg}`, detail: def.name, icon: 'attack', dmg };
  if (ward > 0) return { type: 'ward', label: `Ward ${ward}`, detail: def.name, icon: 'ward', ward };
  if (e.draw || e.heal || e.relic || e.crown) return { type: 'scheme', label: 'Scheming', detail: def.name, icon: 'scheme' };
  return { type: 'scheme', label: def.name, detail: 'Plotting', icon: 'scheme' };
}

function enemyTakeTurn(state) {
  const actor = state.enemy;
  const opponent = state.player;
  const difficulty = state.difficulty;
  const maxPlays = difficulty === 'Squire' ? 2 : difficulty === 'Knight' ? 3 : 4;
  let plays = 0;

  // Crown surge for enemy? Give enemy a crown mechanic too for fairness/fun (simplified: at 5 they auto-surge)
  if (state.enemyCrown >= CROWN_MAX) {
    state.enemyCrown = 0;
    state.log.push('The Ash Regent unleashes a Dark Surge!');
    const res = dealDamage(opponent, 7);
    addWard(actor, 4);
    state.animations.push({ type: 'crown', target: 'player', amount: 7 });
    state.animations.push({ type: 'ward', target: 'enemy', amount: 4 });
    state.lastPlayed = { defId: 'crown_surge', by: 'enemy', kindled: false, name: 'Dark Surge' };
    checkWinner(state);
    if (state.winner) return;
  }

  while (plays < maxPlays) {
    const playable = actor.hand
      .map((card, idx) => ({ card, idx, def: getCardDef(card.defId) }))
      .filter(x => x.def.cost <= actor.mana);
    if (playable.length === 0) break;

    // Difficulty tuning: Squire picks randomly from decent options, Knight/Sovereign pick best
    let choice;
    if (difficulty === 'Squire') {
      // 40% chance to pick suboptimal
      const scored = playable.map(x => ({ ...x, score: scoreCardForAI(state, x.card, actor, opponent) + state.rng() * 6 }));
      scored.sort((a, b) => b.score - a.score);
      const pool = scored.slice(0, Math.min(3, scored.length));
      choice = pool[Math.floor(state.rng() * pool.length)];
    } else {
      const scored = playable.map(x => ({ ...x, score: scoreCardForAI(state, x.card, actor, opponent) + (difficulty === 'Sovereign' ? 0 : state.rng() * 2) }));
      scored.sort((a, b) => b.score - a.score);
      // Sovereign: occasional lookahead-ish bonus for kill/ward when low
      choice = scored[0];
      if (difficulty === 'Knight' && state.rng() < 0.2 && scored[1]) choice = scored[1];
    }

    const { card, def } = choice;
    const handIndex = actor.hand.findIndex(c => c.uid === card.uid);
    if (handIndex < 0) break;
    actor.hand.splice(handIndex, 1);
    actor.mana -= def.cost;
    state.stats.enemyCardsPlayed = (state.stats.enemyCardsPlayed || 0) + 1;

    const aspect = currentAspect(state);
    const kindled = def.suit === aspect;
    state.lastPlayed = { defId: def.id, by: 'enemy', kindled };
    state.log.push(`Ash Regent plays ${def.name}${kindled ? ' [KINDLED]' : ''}.`);

    if (kindled) {
      state.enemyCrown = clamp((state.enemyCrown || 0) + 1, 0, CROWN_MAX);
      state.log.push(`Ash Regent's crown stirs (${state.enemyCrown}/${CROWN_MAX}).`);
    }

    applyEffect(state, actor, opponent, def.effect, def.name, false, {});
    if (kindled && def.kindle) {
      const k = { ...def.kindle };
      const opts = {};
      if (k.extraHits) { opts.extraHits = k.extraHits; k.extraHits = 0; }
      const kindleEffect = {};
      if (k.damage) kindleEffect.damage = k.damage;
      if (k.ward) kindleEffect.ward = k.ward;
      if (k.heal) kindleEffect.heal = k.heal;
      if (k.draw) kindleEffect.draw = k.draw;
      if (k.chill) kindleEffect.chill = k.chill;
      if (k.crown) { /* enemy crown handled above */ }
      if (k.manaNow) kindleEffect.manaNow = k.manaNow;
      if (k.bonusBurn) kindleEffect.bonusBurn = k.bonusBurn;
      if (opts.extraHits && def.effect.damage) {
        kindleEffect.damage = (kindleEffect.damage || 0) + (def.effect.damage * opts.extraHits);
      }
      if (Object.keys(kindleEffect).length > 0) {
        state.log.push(`Enemy Kindle flares!`);
        applyEffect(state, actor, opponent, kindleEffect, `${def.name} (Kindle)`, false, {});
      }
    }

    actor.discard.push(card);
    plays++;
    checkWinner(state);
    if (state.winner) return;
  }

  if (plays === 0) state.log.push('The Ash Regent holds position.');
}

export function endPlayerTurn(state) {
  if (state.phase !== 'player' || state.winner) return { ok: false };
  state.animations = [];
  endTurnCleanup(state, state.player, true);
  checkWinner(state);
  if (state.winner) return { ok: true };

  // Enemy turn (same round/aspect as player's turn)
  state.phase = 'enemy';
  startTurnEnemy(state);
  state.enemyIntent = computeEnemyIntent(state);
  enemyTakeTurn(state);
  endTurnCleanup(state, state.enemy, false);
  checkWinner(state);
  if (state.winner) { state.stats.turns = state.turnNumber; return { ok: true }; }

  // Start next player turn
  state.turnNumber += 1;
  state.stats.turns = state.turnNumber;
  state.phase = 'player';
  state.player.maxMana = clamp(state.player.maxMana + 1, 3, MAX_MANA_CAP);
  let mana = state.player.maxMana;
  if (state.player.chill > 0) {
    mana = Math.max(0, mana - state.player.chill);
    state.log.push(`You are chilled and lose ${state.player.chill} mana.`);
    state.player.chill = 0;
  }
  state.player.mana = mana;
  applyRelicTrigger(state, state.player, state.enemy, 'start');
  drawCards(state, state.player, 1, false);
  state.enemyIntent = computeEnemyIntent(state);
  state.log.push(`--- Turn ${state.turnNumber}: ${aspectName(currentAspect(state))} Aspect ---`);
  checkWinner(state);
  return { ok: true };
}

function startTurnEnemy(state) {
  // Enemy mana ramps but capped; enemy turnNumber not advanced (shares round aspect)
  state.enemy.maxMana = clamp(state.enemy.maxMana + 1, 3, MAX_MANA_CAP);
  let mana = state.enemy.maxMana;
  if (state.enemy.chill > 0) {
    mana = Math.max(0, mana - state.enemy.chill);
    state.log.push(`Ash Regent is chilled and loses ${state.enemy.chill} mana.`);
    state.enemy.chill = 0;
  }
  state.enemy.mana = mana;
  applyRelicTrigger(state, state.enemy, state.player, 'start');
  drawCards(state, state.enemy, 1, false);
}

export function createGame(difficulty = 'Knight', seed = Date.now()) {
  const rng = createRng(seed);
  const state = {
    seed,
    rng,
    difficulty,
    phase: 'player', // 'player' | 'enemy' | 'win' | 'loss'
    winner: null,
    turnNumber: 1,
    crown: 0,
    enemyCrown: 0,
    player: makeActor('You', STARTER_DECK, rng),
    enemy: makeActor('The Ash Regent', ENEMY_DECK, rng),
    log: ['The brazier flares. The duel begins.'],
    animations: [],
    lastPlayed: null,
    enemyIntent: null,
    stats: {
      turns: 1,
      damageDealt: 0,
      kindles: 0,
      cardsPlayed: 0,
      enemyCardsPlayed: 0,
      finalScore: 0,
      grade: 'C',
    },
  };

  // Initial draw
  drawCards(state, state.player, 5, false);
  drawCards(state, state.enemy, 5, false);
  // Turn 1 setup
  state.player.maxMana = 3;
  state.player.mana = 3;
  state.enemy.maxMana = 3;
  state.enemy.mana = 3;
  state.enemyIntent = computeEnemyIntent(state);
  state.log.push(`Turn 1: ${aspectName(currentAspect(state))} Aspect rises.`);
  return state;
}

function cloneCardForShot(defId, uidSuffix) {
  return { uid: `shot-${defId}-${uidSuffix}`, defId };
}

export function createShotState(shotName) {
  if (shotName === 'title') {
    const s = createGame('Knight', 42);
    s.phase = 'title';
    s.log = ['A royal duel awaits by the hearth.'];
    return s;
  }

  if (shotName === 'win') {
    const s = createGame('Knight', 77);
    // Play out a bit to make it look real
    s.phase = 'win';
    s.winner = 'player';
    s.turnNumber = 8;
    s.player.hp = 14;
    s.player.maxHp = 30;
    s.player.ward = 6;
    s.player.maxMana = 6;
    s.player.mana = 2;
    s.player.hand = [
      cloneCardForShot('flame_pike', 'w1'),
      cloneCardForShot('glacial_ward', 'w2'),
      cloneCardForShot('verdant_bloom', 'w3'),
      cloneCardForShot('searing_brand', 'w4'),
      cloneCardForShot('star_bolt', 'w5'),
    ];
    s.player.relics = [
      { uid: 'shot-r1', defId: 'cinder_reliquary' },
      { uid: 'shot-r2', defId: 'oracle_prism' },
    ];
    s.player.deck = [cloneCardForShot('star_bolt','d1'), cloneCardForShot('frostbite','d2')];
    s.player.discard = [cloneCardForShot('cinder_lash','x1'), cloneCardForShot('ice_lance','x2'), cloneCardForShot('astral_sigil','x3')];
    s.enemy.hp = 0;
    s.enemy.maxHp = 30;
    s.enemy.ward = 0;
    s.enemy.maxMana = 6;
    s.enemy.mana = 0;
    s.enemy.hand = [cloneCardForShot('winters_edict','e1'), cloneCardForShot('thorn_volley','e2')];
    s.enemy.relics = [{ uid: 'shot-er1', defId: 'frozen_mirror' }];
    s.enemy.deck = [cloneCardForShot('ice_lance','ed1')];
    s.enemy.discard = [cloneCardForShot('cinder_lash','ex1'), cloneCardForShot('ashen_bulwark','ex2')];
    s.crown = 2;
    s.enemyCrown = 3;
    s.lastPlayed = { defId: 'crown_surge', by: 'player', kindled: false, name: 'Crown Surge' };
    s.clash = {
      player: { defId: 'searing_brand', kindled: true },
      enemy: { defId: 'ice_lance', kindled: true },
    };
    s.lastPlayerPlayed = { defId: 'crown_surge', by: 'player', kindled: false, name: 'Crown Surge' };
    s.stats = { turns: 8, damageDealt: 48, kindles: 5, cardsPlayed: 14, enemyCardsPlayed: 11, finalScore: 0, grade: 'C' };
    s.stats.finalScore = 962;
    s.stats.grade = 'S';
    s.log = [
      'Turn 8: Ember Aspect rises.',
      'You play Searing Brand [KINDLED].',
      'Kindle flares!',
      'Crown Charge +2 (5/5).',
      'CROWN SURGE! The Ember Crown blazes.',
      'Crown Surge deals 7 damage.',
      'The Ash Regent falls. The crown is yours.',
    ];
    s.enemyIntent = { type: 'defeated', label: 'Fallen', detail: 'Defeated', icon: 'skull' };
    return s;
  }

  if (shotName === 'loss') {
    const s = createGame('Knight', 91);
    s.phase = 'loss';
    s.winner = 'enemy';
    s.turnNumber = 7;
    s.player.hp = 0;
    s.player.maxHp = 30;
    s.player.ward = 0;
    s.player.maxMana = 5;
    s.player.mana = 0;
    s.player.hand = [cloneCardForShot('verdant_bloom','l1'), cloneCardForShot('glacial_ward','l2')];
    s.player.relics = [{ uid: 'shot-pr1', defId: 'thornheart_idol' }];
    s.player.deck = [cloneCardForShot('star_bolt','ld1')];
    s.player.discard = [cloneCardForShot('cinder_lash','lx1'), cloneCardForShot('frostbite','lx2')];
    s.enemy.hp = 9;
    s.enemy.maxHp = 30;
    s.enemy.ward = 3;
    s.enemy.maxMana = 5;
    s.enemy.mana = 1;
    s.enemy.hand = [cloneCardForShot('flame_pike','eh1'), cloneCardForShot('ice_lance','eh2'), cloneCardForShot('ashen_bulwark','eh3')];
    s.enemy.relics = [{ uid: 'shot-er2', defId: 'cinder_reliquary' }, { uid: 'shot-er3', defId: 'frozen_mirror' }];
    s.enemy.deck = [cloneCardForShot('winters_edict','ed2')];
    s.enemy.discard = [cloneCardForShot('frostbite','ex1')];
    s.crown = 3;
    s.enemyCrown = 4;
    s.lastPlayed = { defId: 'ice_lance', by: 'enemy', kindled: true, name: 'Ice Lance' };
    s.clash = {
      player: { defId: 'vine_snare', kindled: true },
      enemy: { defId: 'ice_lance', kindled: true },
    };
    s.stats = { turns: 7, damageDealt: 28, kindles: 3, cardsPlayed: 10, enemyCardsPlayed: 11, finalScore: 0, grade: 'C' };
    finalizeScore(s);
    s.log = [
      'Turn 7: Frost Aspect rises.',
      'Ash Regent plays Ice Lance [KINDLED].',
      'Ice Lance deals 8 damage.',
      'Enemy Kindle flares!',
      'You are chilled (-1 mana next turn).',
      'You fall to one knee. The Ash Regent claims the crown.',
    ];
    s.enemyIntent = { type: 'attack', label: 'Attack 8', detail: 'Ice Lance', icon: 'attack', dmg: 8 };
    return s;
  }

  // table / default: exciting Turn 5 mid-game
  const s = createGame('Knight', 1337);
  // manually craft a vivid mid-game state
  s.phase = 'player';
  s.turnNumber = 5;
  s.player.hp = 21;
  s.player.maxHp = 30;
  s.player.ward = 4;
  s.player.maxMana = 5;
  s.player.mana = 4;
  s.player.hand = [
    cloneCardForShot('flame_pike', 'p1'),
    cloneCardForShot('glacial_ward', 'p2'),
    cloneCardForShot('vine_snare', 'p3'),
    cloneCardForShot('astral_sigil', 'p4'),
    cloneCardForShot('thorn_volley', 'p5'),
  ];
  s.player.deck = [
    cloneCardForShot('star_bolt','pd1'), cloneCardForShot('verdant_bloom','pd2'),
    cloneCardForShot('cinder_lash','pd3'), cloneCardForShot('frostbite','pd4'),
  ];
  s.player.discard = [
    cloneCardForShot('ashen_bulwark','px1'), cloneCardForShot('veil_of_motes','px2'), cloneCardForShot('searing_brand','px3'),
  ];
  s.player.relics = [{ uid: 'shot-pr-cinder', defId: 'cinder_reliquary' }];

  s.enemy.hp = 18;
  s.enemy.maxHp = 30;
  s.enemy.ward = 2;
  s.enemy.maxMana = 5;
  s.enemy.mana = 3;
  s.enemy.hand = [
    cloneCardForShot('ice_lance', 'e1'),
    cloneCardForShot('winters_edict', 'e2'),
    cloneCardForShot('thornheart_idol', 'e3'),
    cloneCardForShot('frostbite', 'e4'),
  ];
  s.enemy.deck = [cloneCardForShot('flame_pike','ed1'), cloneCardForShot('cinder_lash','ed2'), cloneCardForShot('star_bolt','ed3')];
  s.enemy.discard = [cloneCardForShot('ashen_bulwark','ex1'), cloneCardForShot('vine_snare','ex2')];
  s.enemy.relics = [{ uid: 'shot-er-frost', defId: 'frozen_mirror' }];

  s.crown = 4;
  s.enemyCrown = 2;
  // Turn 5 => aspect index (5-1)%4 = 0 => ember
  s.lastPlayed = { defId: 'ice_lance', by: 'enemy', kindled: false, name: 'Ice Lance' };
  s.lastPlayerPlayed = { defId: 'searing_brand', by: 'player', kindled: true, name: 'Searing Brand' };
  s.clash = {
    player: { defId: 'searing_brand', kindled: true },
    enemy: { defId: 'ice_lance', kindled: false },
  };
  s.stats = { turns: 5, damageDealt: 23, kindles: 3, cardsPlayed: 7, enemyCardsPlayed: 6, finalScore: 0, grade: 'C' };
  s.log = [
    'Turn 4: Aether Aspect fades.',
    'Ash Regent plays Ice Lance.',
    'Ice Lance deals 8 damage.',
    '--- Turn 5: Ember Aspect rises ---',
    'You play Searing Brand [KINDLED].',
    'Kindle flares! Crown Charge +2 (4/5).',
    'Crown Surge is ready soon.',
  ];
  // Make sure intent is computed against this exact state
  s.enemyIntent = computeEnemyIntent(s);
  // set turnNumber so aspect is ember ( (5-1)%4 = 0 = ember )
  return s;
}

export function getAspectForTurn(turnNumber) {
  return SUIT_ORDER[(turnNumber - 1) % SUIT_ORDER.length];
}

export function getCrownMax() { return CROWN_MAX; }
export { MAX_HP, MAX_MANA_CAP };
