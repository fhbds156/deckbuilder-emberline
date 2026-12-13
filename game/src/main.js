// Emberline main — boot, input (mouse + keyboard), sound, and screenshot staging.
// Rules live in engine.js, drawing in render.js, definitions in data.js.

import {
  newRun, enterNode, playCard, endTurn, needsTarget, makeCard, nodeById,
  applyEventChoice, gainRelic, rollRelic,
} from './engine.js';
import {
  topbarHtml, titleHtml, combatHtml, mapHtml, rewardHtml, restHtml,
  shopHtml, eventHtml, endHtml, deckOverlayHtml,
} from './render.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 1e9);
let run = newRun(seed);
let soundOn = true;
let audioCtx = null;

function beep(freq, dur = 0.09, type = 'triangle', gain = 0.05) {
  if (!soundOn) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator(); const g = audioCtx.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    osc.connect(g).connect(audioCtx.destination); osc.start(); osc.stop(audioCtx.currentTime + dur);
  } catch { /* sound is optional */ }
}
const sfx = {
  play: () => { beep(660, 0.08); beep(990, 0.1, 'triangle', 0.035); },
  hit: () => beep(160, 0.14, 'sawtooth', 0.05),
  block: () => beep(320, 0.1, 'square', 0.03),
  coin: () => { beep(1180, 0.07); setTimeout(() => beep(1560, 0.1), 70); },
  turn: () => beep(440, 0.09),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.16), i * 110)),
};

// Drifting embers, moon, rooftops and lit tower windows behind the game.
(function backdrop() {
  const el = document.getElementById('backdrop');
  let html = '<div class="moon"></div><div class="tower"></div><div class="roofs"></div>';
  for (let i = 0; i < 22; i++) {
    const x = 45 + Math.random() * 10; const y = 6 + i * 4.1;
    html += `<div class="win" style="left:${x}%;top:${y}%;opacity:${0.35 + Math.random() * 0.65}"></div>`;
  }
  for (let i = 0; i < 52; i++) {
    const s = 3 + Math.random() * 6;
    html += `<div class="ember-dot" style="left:${Math.random() * 100}%;bottom:-12px;width:${s}px;height:${s}px;
      animation-duration:${6 + Math.random() * 9}s;animation-delay:${-Math.random() * 12}s"></div>`;
  }
  el.innerHTML = html;
})();

const stage = document.getElementById('stage');
const topbar = document.getElementById('topbar');
const overlay = document.getElementById('overlay');
let floaterTimer = null;

function render() {
  topbar.innerHTML = topbarHtml(run);
  document.body.classList.toggle('lowhp', run.screen === 'combat' && run.hp <= run.maxHp * 0.25);
  stage.innerHTML =
    run.screen === 'title' ? titleHtml(run)
    : run.screen === 'map' ? mapHtml(run)
    : run.screen === 'combat' ? combatHtml(run)
    : run.screen === 'reward' ? rewardHtml(run)
    : run.screen === 'rest' ? restHtml(run)
    : run.screen === 'shop' ? shopHtml(run)
    : run.screen === 'event' ? eventHtml(run)
    : run.screen === 'victory' ? endHtml(run, true)
    : endHtml(run, false);
  if (run.floaters.length) {
    clearTimeout(floaterTimer);
    floaterTimer = setTimeout(() => { run.floaters = []; if (run.screen === 'combat') render(); }, 1250);
  }
}

function toMap() { run.screen = 'map'; run.combat = null; run.reward = null; render(); }

function tryPlay(cardUid) {
  const c = run.combat; if (!c) return;
  const card = c.hand.find((x) => x.uid === cardUid); if (!card) return;
  const alive = c.enemies.filter((e) => e.hp > 0);
  if (needsTarget(card) && alive.length > 1 && c.selectedUid !== cardUid) {
    c.selectedUid = cardUid; c.targetUid = alive[0].uid;
    run.message = `Choose a target for the card — click an enemy.`;
    beep(520, 0.06); render(); return;
  }
  const target = c.targetUid && alive.some((e) => e.uid === c.targetUid) ? c.targetUid : alive[0]?.uid;
  const before = run.hp;
  const res = playCard(run, cardUid, target);
  if (res.ok) { sfx.play(); if (run.screen === 'reward') sfx.coin(); if (run.screen === 'victory') sfx.win(); }
  else run.message = res.why === 'not enough energy' ? 'Not enough Energy for that card.' : run.message;
  if (run.hp < before) sfx.hit();
  render();
}

document.addEventListener('click', (ev) => {
  const cardEl = ev.target.closest('[data-card]');
  const enemyEl = ev.target.closest('[data-enemy]');
  const nodeEl = ev.target.closest('[data-node]');
  const actionEl = ev.target.closest('[data-action]');
  const shopEl = ev.target.closest('[data-shop-card]');
  const eventEl = ev.target.closest('[data-event]');

  if (enemyEl && run.screen === 'combat') {
    const c = run.combat; c.targetUid = Number(enemyEl.dataset.enemy);
    if (c.selectedUid) { const uid = c.selectedUid; c.selectedUid = null; 
      const res = playCard(run, uid, c.targetUid); if (res.ok) sfx.play(); }
    render(); return;
  }
  if (cardEl) {
    const uid = Number(cardEl.dataset.card);
    if (run.screen === 'combat') tryPlay(uid);
    else if (run.screen === 'reward') {
      const card = run.reward.cards.find((x) => x.uid === uid);
      if (card) { run.deck.push(card); sfx.coin(); toMap(); }
    }
    return;
  }
  if (nodeEl) { enterNode(run, nodeEl.dataset.node); sfx.turn(); render(); return; }
  if (shopEl) {
    const item = run.shop.cards[Number(shopEl.dataset.shopCard)];
    if (item && !item.sold && run.gold >= item.price) {
      run.gold -= item.price; item.sold = true; run.deck.push(item.card); sfx.coin();
    }
    render(); return;
  }
  if (eventEl) { applyEventChoice(run, run.event.choices[Number(eventEl.dataset.event)]); sfx.coin(); render(); return; }
  if (!actionEl) return;
  const action = actionEl.dataset.action;
  if (action === 'start') { run.screen = 'map'; sfx.win(); render(); }
  else if (action.startsWith('asc-')) {
    const asc = Number(action.slice(4));
    run = newRun(seed, asc); render();
  }
  else if (action === 'daily') {
    const d = new Date();
    const dailySeed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    run = newRun(dailySeed, run.ascension); run.screen = 'map'; sfx.win(); render();
  }
  else if (action === 'restart') { run = newRun(Math.floor(Math.random() * 1e9), run.ascension); run.screen = 'map'; render(); }
  else if (action === 'endturn' && run.screen === 'combat') {
    const before = run.hp; endTurn(run);
    if (run.hp < before) sfx.hit(); else sfx.turn();
    if (run.screen === 'defeat') sfx.hit();
    render();
  }
  else if (action === 'skip-reward' || action === 'leave') toMap();
  else if (action === 'rest-heal') { run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3)); sfx.coin(); toMap(); }
  else if (action === 'rest-upgrade') {
    const plain = run.deck.filter((card) => !card.upgraded);
    if (plain.length) plain[Math.floor(run.rng() * plain.length)].upgraded = true;
    sfx.coin(); toMap();
  }
  else if (action === 'shop-heal' && run.gold >= run.shop.healPrice) {
    run.gold -= run.shop.healPrice; run.hp = Math.min(run.maxHp, run.hp + 20); sfx.coin(); render();
  }
  else if (action === 'shop-relic' && run.shop.relic && run.gold >= run.shop.relicPrice) {
    run.gold -= run.shop.relicPrice; gainRelic(run, run.shop.relic); run.shop.relic = null; sfx.coin(); render();
  }
  else if (action === 'deck') { overlay.innerHTML = deckOverlayHtml(run); overlay.classList.add('open'); }
  else if (action === 'close-deck') overlay.classList.remove('open');
  else if (action === 'sound') { soundOn = !soundOn; actionEl.textContent = soundOn ? '♪' : '✕'; }
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { overlay.classList.remove('open'); return; }
  if (run.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { run.screen = 'map'; render(); return; }
  if (run.screen !== 'combat') return;
  if (ev.key >= '1' && ev.key <= '9') {
    const card = run.combat.hand[Number(ev.key) - 1];
    if (card) tryPlay(card.uid);
  } else if (ev.key === 'e' || ev.key === 'E' || ev.key === 'Enter') {
    endTurn(run); sfx.turn(); render();
  } else if (ev.key === 'Tab') {
    ev.preventDefault();
    const alive = run.combat.enemies.filter((e) => e.hp > 0);
    const i = alive.findIndex((e) => e.uid === run.combat.targetUid);
    run.combat.targetUid = alive[(i + 1) % alive.length]?.uid; render();
  }
});

// ---------- deterministic staging for screenshots (?shot=combat|map|reward|boss) ----------
// These build real run states through the same engine entry points a player uses,
// then arrange a legible mid-run moment. Normal play never takes this path.
function stageShot(name) {
  run = newRun(seed || 7);
  run.gold = 164; run.relics = ['brass_key', 'ember_charm'];
  const growDeck = () => ['ember_arc', 'twin_spark', 'cinder_wall', 'stoke', 'backdraft']
    .forEach((id) => run.deck.push(makeCard(id)));
  if (name === 'map') {
    growDeck(); run.hp = 58; run.floor = 4;
    const path = [0, 1, 2, 3].map((r) => run.map.nodes.find((n) => n.row === r));
    path.forEach((n) => { n.done = true; });
    run.nodeId = path[3].id;
    // Make sure the current node visibly branches.
    const above = run.map.nodes.filter((n) => n.row === 4);
    run.nodeId && (nodeById(run, run.nodeId).next = above.slice(0, 2).map((n) => n.id));
    run.screen = 'map';
  } else if (name === 'reward') {
    growDeck(); run.hp = 51; run.floor = 3;
    run.relics.push('cinder_heart');
    run.reward = { gold: 68, relic: 'cinder_heart',
      cards: [makeCard('phoenix'), makeCard('sunfall'), makeCard('heart_of_coals', true)] };
    run.screen = 'reward';
  } else if (name === 'boss') {
    growDeck(); ['nova', 'inferno', 'comet'].forEach((id) => run.deck.push(makeCard(id)));
    run.hp = 47; run.floor = 10; run.relics.push('oil_flask', 'glass_lantern');
    enterNode(run, 'boss');
    const c = run.combat;
    c.enemies[0].hp = 74; c.enemies[0].burn = 9; c.enemies[0].exposed = 2;
    c.enemies[0].intent = c.enemies[0].pattern[4]; // Attack 17 — big pulsing intent
    c.hand = [makeCard('nova'), makeCard('phoenix'), makeCard('aegis'), makeCard('kindle', true), makeCard('soot_step')];
    c.energy = 3; c.playerBlock = 8; c.playerStrength = 4;
    c.selectedUid = c.hand[0].uid; c.targetUid = c.enemies[0].uid;
    c.discardPile = [makeCard('spark'), makeCard('guard'), makeCard('flare'), makeCard('ember_arc')];
    run.floaters = [
      { target: c.enemies[0].uid, text: '-22', kind: 'dmg' },
      { target: c.enemies[0].uid, text: '♨ 9', kind: 'dmg' },
    ];
    run.message = 'Phoenix Dive lands! Attack 17 incoming — block, or burn it down.';
  } else { // combat cover — frozen mid-strike
    growDeck(); run.hp = 63; run.floor = 2;
    const first = run.map.nodes.find((n) => n.row === 1 && n.type === 'combat')
      || run.map.nodes.find((n) => n.row === 0);
    enterNode(run, first.id);
    const c = run.combat;
    c.enemies.forEach((e, i) => {
      e.intent = e.pattern.find((p) => p.kind === 'attack') || e.pattern[0];
      e.hp = Math.max(9, e.maxHp - (i === 0 ? 14 : 5));
    });
    if (c.enemies[0]) { c.enemies[0].burn = 6; c.enemies[0].exposed = 2; }
    if (c.enemies[1]) c.enemies[1].burn = 3;
    c.hand = [makeCard('ember_arc'), makeCard('spark'), makeCard('cinder_wall'),
      makeCard('kindle'), makeCard('twin_spark')];
    c.energy = 1; c.playerBlock = 11; c.playerStrength = 2;
    c.selectedUid = c.hand[4].uid;
    c.discardPile = [makeCard('guard'), makeCard('flare'), makeCard('ember_bite')];
    c.targetUid = c.enemies[0]?.uid;
    run.floaters = c.enemies[0] ? [
      { target: c.enemies[0].uid, text: '-13', kind: 'dmg' },
      { target: c.enemies[0].uid, text: '+6 ♨', kind: 'dmg' },
      { target: 'player', text: '+5', kind: 'heal' },
    ] : [];
    run.message = `Ember Arc cracks the ${c.enemies[0]?.name || 'enemy'} open — Exposed and burning!`;
  }
  render();
}

if (params.get('shot')) stageShot(params.get('shot'));
else render();

// Exposed for headless playtests.
window.__emberline = { get run() { return run; }, enterNode, playCard, endTurn, render };
