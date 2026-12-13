// Emberline engine — run state, map generation, and turn-based combat rules.
// Pure logic: render.js draws whatever state this module produces, main.js feeds it input.

import { CARDS, ENEMIES, RELICS, EVENTS, STARTER_DECK } from './data.js';

// Deterministic RNG so a seed always climbs the same tower (screenshots are reproducible).
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let uid = 1;
export const makeCard = (id, upgraded = false) => ({ uid: uid++, id, upgraded });
export const cardDef = (card) => CARDS[card.id];

// Upgraded cards: +3 damage / +3 block / +2 burn, cost −1 (min 0) for 2+ cost cards.
export function cardFx(card) {
  const base = { ...cardDef(card).fx };
  if (card.upgraded) {
    if (base.dmg) base.dmg += 3;
    if (base.block) base.block += 3;
    if (base.burn) base.burn += 2;
    if (base.heal) base.heal += 3;
    if (base.draw) base.draw += 1;
  }
  return base;
}
export const cardCost = (card) => Math.max(0, cardDef(card).cost - (card.upgraded && cardDef(card).cost >= 2 ? 1 : 0));
export function cardText(card) {
  const fx = cardFx(card); const parts = [];
  if (fx.retain) parts.push('Retain.');
  if (fx.ethereal) parts.push('Ethereal.');
  if (fx.dmg) parts.push(`Deal ${fx.dmg} damage${fx.hits > 1 ? ` ${fx.hits} times` : ''}${fx.all ? ' to ALL enemies' : ''}.`);
  if (fx.block) parts.push(`Gain ${fx.block} Block.`);
  if (fx.burn) parts.push(`Apply ${fx.burn} Burn${fx.all && !fx.dmg ? ' to ALL enemies' : ''}.`);
  if (fx.exposed) parts.push(`Apply ${fx.exposed} Exposed.`);
  if (fx.dimmed) parts.push(`Apply ${fx.dimmed} Dimmed.`);
  if (fx.strength) parts.push(`Gain ${fx.strength} Strength.`);
  if (fx.blockPerTurn) parts.push(`At turn start, gain ${fx.blockPerTurn} Block.`);
  if (fx.burnAllPerTurn) parts.push(`Each turn, ALL enemies gain ${fx.burnAllPerTurn} Burn.`);
  if (fx.draw) parts.push(`Draw ${fx.draw} card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.energy) parts.push(`Gain ${fx.energy} Energy.`);
  if (fx.heal) parts.push(`Heal ${fx.heal} HP.`);
  if (fx.lifesteal) parts.push('Heal equal to damage dealt.');
  if (fx.exhaustSelf) parts.push('Exhaust.');
  return parts.join(' ');
}

// Difficulty tiers: Ember (normal), Blaze, Inferno — tougher enemies, higher score.
export const ASCENSIONS = [
  { name: 'Ember', hpScale: 1, atkBonus: 0, scoreMult: 1 },
  { name: 'Blaze', hpScale: 1.15, atkBonus: 1, scoreMult: 1.5 },
  { name: 'Inferno', hpScale: 1.3, atkBonus: 2, scoreMult: 2 },
];

export function newRun(seed, ascension = 0) {
  const rng = mulberry32(seed);
  const run = {
    seed, rng, ascension, screen: 'title', hp: 80, maxHp: 80, gold: 99,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [], floor: 0, map: null, nodeId: null,
    combat: null, reward: null, shop: null, event: null, rest: null,
    stats: { combats: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0 },
    log: [], floaters: [], message: '',
  };
  run.map = generateMap(rng);
  return run;
}

// Branching tower map: 9 floors of rooms, then the boss. Each node links to 1–2 above it.
export function generateMap(rng) {
  const rows = 9; const nodes = []; const byRow = [];
  for (let r = 0; r < rows; r++) {
    const count = r === 0 ? 3 : 3 + Math.floor(rng() * 2); // 3–4 wide
    const row = [];
    for (let i = 0; i < count; i++) {
      let type = 'combat';
      const roll = rng();
      if (r === 0) type = 'combat';
      else if (r === rows - 1) type = rng() < 0.6 ? 'rest' : 'shop';
      else if (roll < 0.16) type = 'elite';
      else if (roll < 0.30) type = 'event';
      else if (roll < 0.42) type = 'rest';
      else if (roll < 0.52) type = 'shop';
      const node = { id: `n${r}-${i}`, row: r, col: i, cols: count, type, next: [], done: false };
      row.push(node); nodes.push(node);
    }
    byRow.push(row);
  }
  const boss = { id: 'boss', row: rows, col: 0, cols: 1, type: 'boss', next: [], done: false };
  nodes.push(boss);
  for (let r = 0; r < rows; r++) {
    const above = r === rows - 1 ? [boss] : byRow[r + 1];
    for (const node of byRow[r]) {
      const frac = node.cols === 1 ? 0.5 : node.col / (node.cols - 1);
      const sorted = [...above].sort((a, b) =>
        Math.abs((a.cols === 1 ? 0.5 : a.col / (a.cols - 1)) - frac) -
        Math.abs((b.cols === 1 ? 0.5 : b.col / (b.cols - 1)) - frac));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng() < 0.55) node.next.push(sorted[1].id);
    }
    // Guarantee every node above is reachable from somewhere below.
    for (const up of above) {
      if (!byRow[r].some((n) => n.next.includes(up.id))) {
        byRow[r][Math.floor(rng() * byRow[r].length)].next.push(up.id);
      }
    }
  }
  return { nodes, rows, bossId: 'boss' };
}

export const nodeById = (run, id) => run.map.nodes.find((n) => n.id === id);
export function reachableNodes(run) {
  if (!run.nodeId) return run.map.nodes.filter((n) => n.row === 0).map((n) => n.id);
  return nodeById(run, run.nodeId).next;
}

const shuffle = (run, arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(run.rng() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};
const pick = (run, arr) => arr[Math.floor(run.rng() * arr.length)];

function spawnEnemy(run, id, floorScale) {
  const def = ENEMIES[id];
  const asc = ASCENSIONS[run.ascension] || ASCENSIONS[0];
  const hp = Math.round(def.hp * (def.boss ? 1 : 1 + floorScale * 0.04) * asc.hpScale);
  const pattern = def.pattern.map((p) => p.kind === 'attack' && asc.atkBonus
    ? { ...p, value: p.value + asc.atkBonus, label: `Attack ${p.value + asc.atkBonus}${p.hits > 1 ? `×${p.hits}` : ''}` }
    : p);
  return {
    uid: uid++, id, name: def.name, shape: def.shape, hue: def.hue,
    hp, maxHp: hp, block: 0, burn: 0, exposed: 0, dimmed: 0, strength: 0,
    pattern, step: Math.floor(run.rng() * def.pattern.length),
    elite: !!def.elite, boss: !!def.boss, intent: null,
  };
}

export function startCombat(run, node) {
  const floor = node.row + 1;
  let ids;
  if (node.type === 'boss') ids = ['first_keeper'];
  else if (node.type === 'elite') ids = [pick(run, ['furnace_brute', 'mirror_duelist', 'gilded_warden'])];
  else {
    const pool = floor <= 2 ? ['cinder_wisp', 'soot_moth', 'ash_hound', 'ember_imp']
      : floor <= 5 ? ['ash_hound', 'stair_knight', 'soot_moth', 'cinder_wisp', 'chimney_bat', 'ember_imp']
      : ['kiln_golem', 'bell_wraith', 'stair_knight', 'ash_hound', 'ash_acolyte', 'tar_brute'];
    ids = run.rng() < 0.45 ? [pick(run, pool), pick(run, pool)] : [pick(run, pool)];
    if (ids.length === 2 && ids[0] === ids[1] && run.rng() < 0.5) ids[1] = pick(run, pool);
  }
  const c = {
    nodeType: node.type, turn: 0, energy: 0, maxEnergy: 3,
    drawPile: shuffle(run, run.deck.map((card) => ({ ...card }))),
    hand: [], discardPile: [], exhaustPile: [],
    enemies: ids.map((id) => spawnEnemy(run, id, node.row)),
    playerBlock: 0, playerStrength: 0, playerExposed: 0, playerDimmed: 0,
    blockPerTurn: 0, burnAllPerTurn: 0, selectedUid: null, targetUid: null, over: false,
  };
  if (run.relics.includes('brass_key')) c.playerBlock += 6;
  if (run.relics.includes('glass_lantern')) c.playerStrength += 2;
  if (run.relics.includes('cinder_heart')) for (const e of c.enemies) e.burn += 3;
  if (run.relics.includes('soot_cloak')) for (const e of c.enemies) e.exposed += 1;
  run.combat = c; run.screen = 'combat';
  for (const e of c.enemies) e.intent = e.pattern[e.step % e.pattern.length];
  startPlayerTurn(run, true);
  run.message = node.type === 'boss' ? 'The First Keeper guards the last flame.'
    : node.type === 'elite' ? 'An elite blocks the stair!' : 'Enemies approach through the smoke.';
}

export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.drawPile.length === 0) {
      if (c.discardPile.length === 0) return;
      c.drawPile = shuffle(run, c.discardPile); c.discardPile = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

function startPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn++;
  c.playerBlock = first ? c.playerBlock : 0;
  if (c.blockPerTurn) c.playerBlock += c.blockPerTurn;
  if (run.relics.includes('warm_stone') && !first) run.hp = Math.min(run.maxHp, run.hp + 2);
  if (c.burnAllPerTurn) for (const e of c.enemies) if (e.hp > 0) e.burn += c.burnAllPerTurn;
  c.energy = c.maxEnergy + (first && run.relics.includes('oil_flask') ? 1 : 0);
  drawCards(run, 5 + (first && run.relics.includes('twin_lens') ? 1 : 0));
  c.selectedUid = null;
}

function damageEnemy(run, enemy, raw, isAttack = true) {
  const c = run.combat;
  let dmg = raw;
  if (isAttack) {
    dmg += c.playerStrength;
    if (c.playerDimmed > 0) dmg = Math.floor(dmg * 0.75);
    if (enemy.exposed > 0) dmg = Math.floor(dmg * 1.5);
  }
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked; dmg -= blocked;
  enemy.hp = Math.max(0, enemy.hp - dmg);
  run.stats.damageDealt += dmg;
  run.floaters.push({ target: enemy.uid, text: blocked && dmg === 0 ? 'BLOCKED' : `-${dmg}`, kind: 'dmg' });
  return dmg;
}

function damagePlayer(run, raw, source) {
  const c = run.combat;
  let dmg = raw + (source ? source.strength : 0);
  if (source && source.dimmed > 0) dmg = Math.floor(dmg * 0.75);
  if (c.playerExposed > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.playerBlock, dmg);
  c.playerBlock -= blocked; dmg -= blocked;
  run.hp = Math.max(0, run.hp - dmg);
  run.floaters.push({ target: 'player', text: blocked && dmg === 0 ? 'BLOCKED' : `-${dmg}`, kind: 'hurt' });
}

export const needsTarget = (card) => {
  const fx = cardFx(card);
  return !fx.all && (fx.dmg || fx.burn || fx.exposed || fx.dimmed) && cardDef(card).type !== 'power'
    && !(fx.block && !fx.dmg && fx.dimmed && !fx.burn && !fx.exposed && card.id === 'smoke_veil') ? true
    : (!fx.all && !!(fx.dmg || fx.burn || fx.exposed) && cardDef(card).type !== 'power');
};

export function playCard(run, cardUid, targetUid) {
  const c = run.combat; if (!c || c.over) return { ok: false, why: 'no combat' };
  const idx = c.hand.findIndex((card) => card.uid === cardUid);
  if (idx < 0) return { ok: false, why: 'not in hand' };
  const card = c.hand[idx]; const cost = cardCost(card);
  if (cost > c.energy) return { ok: false, why: 'not enough energy' };
  const fx = cardFx(card);
  const alive = c.enemies.filter((e) => e.hp > 0);
  let targets = fx.all ? alive : alive.filter((e) => e.uid === targetUid);
  if (needsTarget(card) && targets.length === 0) targets = [alive[0]];
  c.energy -= cost; c.hand.splice(idx, 1);
  run.stats.cardsPlayed++;
  let dealt = 0;
  for (const e of targets) {
    if (fx.dmg) for (let h = 0; h < (fx.hits || 1); h++) if (e.hp > 0) dealt += damageEnemy(run, e, fx.dmg);
    if (fx.burn) e.burn += fx.burn;
    if (fx.exposed) e.exposed += fx.exposed;
    if (fx.dimmed) e.dimmed += fx.dimmed;
  }
  if (fx.lifesteal && dealt > 0) {
    run.hp = Math.min(run.maxHp, run.hp + dealt);
    run.floaters.push({ target: 'player', text: `+${dealt}`, kind: 'heal' });
  }
  if (card.id === 'smoke_veil' && alive[0]) alive[0].dimmed += fx.dimmed || 0;
  if (fx.block) c.playerBlock += fx.block;
  if (fx.strength) c.playerStrength += fx.strength;
  if (fx.blockPerTurn) c.blockPerTurn += fx.blockPerTurn;
  if (fx.burnAllPerTurn) c.burnAllPerTurn += fx.burnAllPerTurn;
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.draw) drawCards(run, fx.draw);
  (fx.exhaustSelf || cardDef(card).type === 'power' ? c.exhaustPile : c.discardPile).push(card);
  c.selectedUid = null;
  run.message = `Played ${cardDef(card).name}${card.upgraded ? '+' : ''}.`;
  checkCombatEnd(run);
  return { ok: true };
}

export function endTurn(run) {
  const c = run.combat; if (!c || c.over) return;
  // Retain cards stay in hand; Ethereal cards exhaust; the rest discard.
  const kept = [];
  for (const card of c.hand) {
    const fx = cardFx(card);
    if (fx.retain) kept.push(card);
    else if (fx.ethereal) c.exhaustPile.push(card);
    else c.discardPile.push(card);
  }
  c.hand = kept;
  // Enemies act on their shown intents. Burn ticks first.
  for (const e of c.enemies) {
    if (e.hp <= 0) continue;
    if (e.burn > 0) { damageEnemy(run, e, e.burn, false); e.burn = Math.max(0, e.burn - 1); }
    if (e.hp <= 0) continue;
    e.block = 0;
    const intent = e.intent;
    if (intent.kind === 'attack') for (let h = 0; h < (intent.hits || 1); h++) damagePlayer(run, intent.value, e);
    else if (intent.kind === 'block') e.block += intent.value;
    else if (intent.kind === 'buff') e.strength += intent.value;
    else if (intent.kind === 'debuff') {
      if (intent.status === 'dimmed') c.playerDimmed += intent.value;
      if (intent.status === 'exposed') c.playerExposed += intent.value;
    }
    if (e.exposed > 0) e.exposed--;
    if (e.dimmed > 0) e.dimmed--;
    e.step++;
    e.intent = e.pattern[e.step % e.pattern.length];
    if (run.hp <= 0) break;
  }
  if (c.playerExposed > 0) c.playerExposed--;
  if (c.playerDimmed > 0) c.playerDimmed--;
  if (checkCombatEnd(run)) return;
  startPlayerTurn(run);
  run.message = `Turn ${c.turn}. The lantern burns on.`;
}

function checkCombatEnd(run) {
  const c = run.combat;
  if (run.hp <= 0 && run.relics.includes('phoenix_feather') && !run.featherUsed) {
    run.featherUsed = true;
    run.hp = Math.ceil(run.maxHp / 2);
    run.floaters.push({ target: 'player', text: 'REVIVED!', kind: 'heal' });
    run.message = 'The Phoenix Feather burns — you rise at half HP!';
  }
  if (run.hp <= 0) { c.over = true; run.screen = 'defeat'; return true; }
  if (c.enemies.every((e) => e.hp <= 0)) {
    c.over = true; run.stats.combats++;
    if (c.nodeType === 'elite') run.stats.elites++;
    run.hp = Math.min(run.maxHp, run.hp + 3); // lantern warmth: small heal after every victory
    if (run.relics.includes('ember_charm')) run.hp = Math.min(run.maxHp, run.hp + 4);
    let gold = c.nodeType === 'boss' ? 0 : c.nodeType === 'elite' ? 55 + Math.floor(run.rng() * 25)
      : 18 + Math.floor(run.rng() * 16);
    if (run.relics.includes('gilded_wick')) gold = Math.round(gold * 1.25);
    if (run.relics.includes('miser_purse')) gold += Math.min(25, Math.floor(run.gold * 0.1));
    run.gold += gold; run.stats.goldEarned += gold;
    if (c.nodeType === 'boss') { run.screen = 'victory'; return true; }
    run.reward = {
      gold, cards: rollRewardCards(run), relic: c.nodeType === 'elite' ? rollRelic(run) : null,
    };
    if (run.reward.relic) gainRelic(run, run.reward.relic);
    run.screen = 'reward';
    return true;
  }
  return false;
}

export function runScore(run, won) {
  const s = run.stats;
  const base = run.floor * 100 + s.combats * 50 + s.elites * 150
    + s.damageDealt + s.goldEarned + run.deck.length * 10 + run.relics.length * 75
    + (won ? 1000 + run.hp * 5 : 0);
  return Math.round(base * (ASCENSIONS[run.ascension] || ASCENSIONS[0]).scoreMult);
}

export function rollRewardCards(run) {
  const pool = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
  const out = [];
  while (out.length < 3) {
    const roll = run.rng();
    const rarity = roll < 0.62 ? 'common' : roll < 0.9 ? 'uncommon' : 'rare';
    const id = pick(run, pool.filter((x) => CARDS[x].rarity === rarity));
    if (!out.includes(id)) out.push(id);
  }
  return out.map((id) => makeCard(id));
}

export function rollRelic(run) {
  const left = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  return left.length ? pick(run, left) : null;
}
export function gainRelic(run, id) {
  if (!id || run.relics.includes(id)) return;
  run.relics.push(id);
  if (id === 'iron_lantern') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
}

export function enterNode(run, nodeId) {
  const node = nodeById(run, nodeId);
  run.nodeId = nodeId; run.floor = node.row + 1; node.done = true;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') startCombat(run, node);
  else if (node.type === 'rest') { run.screen = 'rest'; run.rest = { used: false }; }
  else if (node.type === 'shop') {
    run.screen = 'shop';
    run.shop = {
      cards: rollRewardCards(run).map((card) => ({ card, price: 45 + Math.floor(run.rng() * 40), sold: false })),
      relic: rollRelic(run), relicPrice: 150, healPrice: 40, removePrice: 60,
    };
  } else if (node.type === 'event') {
    run.screen = 'event'; run.event = { ...pick(run, EVENTS), resolved: '' };
  }
}

export function applyEventChoice(run, choice) {
  const fx = choice.fx; const notes = [];
  if (fx.gold) { run.gold = Math.max(0, run.gold + fx.gold); notes.push(`${fx.gold > 0 ? '+' : ''}${fx.gold} gold`); }
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); notes.push(`healed ${fx.heal}`); }
  if (fx.hp) { run.hp = Math.max(1, run.hp + fx.hp); notes.push(`${fx.hp} HP`); }
  if (fx.relic) { const r = rollRelic(run); gainRelic(run, r); if (r) notes.push(`relic: ${RELICS[r].name}`); }
  if (fx.randomCard) { const card = rollRewardCards(run)[0]; run.deck.push(card); notes.push(`added ${CARDS[card.id].name}`); }
  if (fx.upgradeRandom) {
    const plain = run.deck.filter((card) => !card.upgraded);
    if (plain.length) { const card = pick(run, plain); card.upgraded = true; notes.push(`upgraded ${CARDS[card.id].name}`); }
  }
  run.event.resolved = notes.join(' · ') || 'Nothing happens.';
  if (run.hp <= 0) run.screen = 'defeat';
}
