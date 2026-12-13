// Emberline rendering — every screen as DOM, characters as hand-drawn inline SVG.
// Big type, big cards, few elements per screen: the fight must read at a glance.

import { CARDS, RELICS, ROOM_META, CARD_TYPES } from './data.js';
import { cardCost, cardText, nodeById, reachableNodes, ASCENSIONS, runScore } from './engine.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- character art ----------
export function heroSvg(size = 250) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 200" aria-label="The lantern-keeper">
    <defs><radialGradient id="lamp" cx="50%" cy="50%"><stop offset="0%" stop-color="#fff6c9"/>
      <stop offset="45%" stop-color="#ffb703"/><stop offset="100%" stop-color="#ffb703" stop-opacity="0"/>
      </radialGradient></defs>
    <circle cx="148" cy="96" r="58" fill="url(#lamp)" opacity="0.85"/>
    <path d="M100 26 L136 78 L146 178 L54 178 L64 78 Z" fill="#173f4d" stroke="#0a2230" stroke-width="4"/>
    <path d="M100 26 L136 78 L128 178 L72 178 L64 78 Z" fill="#1f5a6b"/>
    <circle cx="100" cy="62" r="27" fill="#f2c79b" stroke="#0a2230" stroke-width="4"/>
    <path d="M70 58 Q100 22 130 58 L122 40 Q100 28 78 40 Z" fill="#ffb703" stroke="#0a2230" stroke-width="3"/>
    <circle cx="90" cy="62" r="4" fill="#221108"/><circle cx="110" cy="62" r="4" fill="#221108"/>
    <path d="M91 76 Q100 82 109 76" stroke="#8a4a21" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M128 96 L146 88" stroke="#f2c79b" stroke-width="11" stroke-linecap="round"/>
    <rect x="136" y="72" width="26" height="38" rx="6" fill="#3a2410" stroke="#ffd166" stroke-width="3.5"/>
    <circle cx="149" cy="91" r="10" fill="#fff3b0"/>
    <path d="M136 72 Q149 56 162 72" stroke="#ffd166" stroke-width="4" fill="none"/>
    <path d="M72 118 L128 118" stroke="#ffb703" stroke-width="7"/>
    <circle cx="100" cy="118" r="8" fill="#ffd166" stroke="#7a4a00" stroke-width="3"/>
  </svg>`;
}

export function enemySvg(e, size = 240) {
  const h = e.hue;
  const body = `hsl(${h} 72% 46%)`, dark = `hsl(${h} 78% 26%)`, lite = `hsl(${h} 92% 68%)`;
  const eyes = (x1, x2, y, r = 7) =>
    `<circle cx="${x1}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#fff"/>
     <circle cx="${x1}" cy="${y + 1}" r="${r / 2}" fill="#160a08"/><circle cx="${x2}" cy="${y + 1}" r="${r / 2}" fill="#160a08"/>`;
  const shapes = {
    wisp: `<path d="M100 14 Q152 70 140 128 Q132 168 100 186 Q68 168 60 128 Q48 70 100 14Z" fill="${body}" stroke="${dark}" stroke-width="5"/>
      <path d="M100 52 Q128 88 120 128 Q112 156 100 164 Q88 156 80 128 Q72 88 100 52Z" fill="${lite}" opacity=".85"/>
      ${eyes(84, 116, 104, 9)}<path d="M86 132 Q100 122 114 132" stroke="#3a1402" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    hound: `<ellipse cx="100" cy="128" rx="66" ry="44" fill="${body}" stroke="${dark}" stroke-width="5"/>
      <circle cx="152" cy="92" r="36" fill="${body}" stroke="${dark}" stroke-width="5"/>
      <path d="M128 66 L118 30 L146 52Z" fill="${dark}"/><path d="M162 60 L168 24 L184 56Z" fill="${dark}"/>
      <ellipse cx="182" cy="104" rx="17" ry="12" fill="${lite}"/><circle cx="194" cy="100" r="6" fill="#160a08"/>
      ${eyes(146, 168, 86, 6)}<path d="M168 116 l6 12 l7-12 l6 12 l7-12" stroke="#fff" stroke-width="4" fill="none"/>
      <rect x="58" y="158" width="15" height="30" rx="6" fill="${dark}"/><rect x="122" y="158" width="15" height="30" rx="6" fill="${dark}"/>
      <path d="M36 116 Q8 96 20 66" stroke="${body}" stroke-width="13" fill="none" stroke-linecap="round"/>`,
    moth: `<ellipse cx="52" cy="86" rx="48" ry="66" fill="${body}" opacity=".8" transform="rotate(-24 52 86)"/>
      <ellipse cx="148" cy="86" rx="48" ry="66" fill="${body}" opacity=".8" transform="rotate(24 148 86)"/>
      <circle cx="46" cy="74" r="13" fill="${lite}"/><circle cx="154" cy="74" r="13" fill="${lite}"/>
      <ellipse cx="100" cy="116" rx="27" ry="62" fill="${dark}"/>
      <circle cx="100" cy="52" r="24" fill="${body}" stroke="${dark}" stroke-width="4"/>${eyes(90, 110, 50, 7)}
      <path d="M88 32 Q70 8 52 12M112 32 Q130 8 148 12" stroke="${lite}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    golem: `<rect x="44" y="66" width="112" height="104" rx="20" fill="${body}" stroke="${dark}" stroke-width="5"/>
      <rect x="66" y="22" width="68" height="54" rx="14" fill="${dark}"/>
      <rect x="80" y="42" width="13" height="13" fill="#ffd166"/><rect x="107" y="42" width="13" height="13" fill="#ffd166"/>
      <path d="M78 64 h44" stroke="#ffd166" stroke-width="5"/>
      <circle cx="100" cy="118" r="27" fill="#2a0d02"/><circle cx="100" cy="118" r="17" fill="#ff8a3d"/>
      <circle cx="100" cy="118" r="8" fill="#fff3b0"/>
      <rect x="12" y="78" width="30" height="82" rx="14" fill="${dark}"/><rect x="158" y="78" width="30" height="82" rx="14" fill="${dark}"/>
      <path d="M58 86 l18 14 M142 86 l-18 14" stroke="${lite}" stroke-width="6"/>`,
    knight: `<path d="M100 30 L140 84 L148 180 L52 180 L60 84Z" fill="${body}" stroke="${dark}" stroke-width="5"/>
      <path d="M100 30 L140 84 L100 104 L60 84Z" fill="${lite}"/>
      <rect x="72" y="38" width="56" height="48" rx="16" fill="#dfe7f2" stroke="${dark}" stroke-width="4"/>
      <rect x="80" y="56" width="40" height="8" rx="4" fill="#160a08"/>
      <path d="M100 38 Q132 6 158 22 Q126 30 112 48Z" fill="#ff4d6d"/>
      <path d="M146 92 L186 40" stroke="#e8eef7" stroke-width="10" stroke-linecap="round"/>
      <path d="M146 92 L132 108" stroke="#ffd166" stroke-width="9" stroke-linecap="round"/>
      <path d="M38 96 h44 v52 q-22 22 -44 0Z" fill="${dark}" stroke="${lite}" stroke-width="4"/>
      <circle cx="60" cy="122" r="11" fill="#ffd166"/>`,
    wraith: `<path d="M100 16 Q150 44 146 112 L132 178 L114 142 L100 182 L86 142 L68 178 L54 112 Q50 44 100 16Z"
        fill="${body}" opacity=".92" stroke="${dark}" stroke-width="5"/>
      <ellipse cx="82" cy="78" rx="10" ry="16" fill="#0b1420"/><ellipse cx="118" cy="78" rx="10" ry="16" fill="#0b1420"/>
      <ellipse cx="100" cy="116" rx="12" ry="19" fill="#0b1420"/>
      <path d="M58 108 Q26 122 18 96M142 108 Q174 122 182 96" stroke="${body}" stroke-width="14" fill="none" stroke-linecap="round"/>
      <circle cx="100" cy="34" r="10" fill="#ffd166"/>`,
    boss: `<defs><radialGradient id="bosslamp"><stop offset="0%" stop-color="#fff6c9"/>
        <stop offset="50%" stop-color="#ffb703"/><stop offset="100%" stop-color="#ffb703" stop-opacity="0"/></radialGradient></defs>
      <circle cx="100" cy="92" r="86" fill="url(#bosslamp)" opacity=".8"/>
      <path d="M100 8 L150 66 L164 190 L36 190 L50 66Z" fill="#2b1030" stroke="#ffd166" stroke-width="5"/>
      <path d="M100 8 L150 66 L100 96 L50 66Z" fill="#4a1a52"/>
      <circle cx="100" cy="58" r="30" fill="#e8d8c8" stroke="#2b1030" stroke-width="4"/>
      <path d="M66 50 Q100 8 134 50 L124 30 Q100 18 76 30Z" fill="#ffd166"/>
      <circle cx="88" cy="58" r="5" fill="#ff3355"/><circle cx="112" cy="58" r="5" fill="#ff3355"/>
      <path d="M86 78 Q100 70 114 78" stroke="#5c0a1c" stroke-width="4" fill="none" stroke-linecap="round"/>
      <rect x="78" y="104" width="44" height="58" rx="9" fill="#160a08" stroke="#ffd166" stroke-width="4"/>
      <circle cx="100" cy="133" r="17" fill="#fff3b0"/><circle cx="100" cy="133" r="8" fill="#ff8a3d"/>
      <path d="M48 96 L14 140M152 96 L186 140" stroke="#e8d8c8" stroke-width="13" stroke-linecap="round"/>`,
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 200" aria-label="${esc(e.name)}">${shapes[e.shape] || shapes.wisp}</svg>`;
}

// ---------- shared pieces ----------
export function cardHtml(card, opts = {}) {
  const def = CARDS[card.id];
  const rot = opts.rot || 0;
  return `<div class="card ${def.type} ${def.rarity} ${opts.cls || ''}"
      data-card="${card.uid}" style="transform: rotate(${rot}deg) translateY(${Math.abs(rot) * 2.2}px);animation-delay:${(opts.deal || 0) * 35}ms"
      role="button" aria-label="${esc(def.name)}">
    <div class="cost">${cardCost(card)}</div>
    <div class="cname">${esc(def.name)}${card.upgraded ? '+' : ''}</div>
    <div class="art">${def.icon}</div>
    <div class="ctype">${CARD_TYPES[def.type].label}${def.rarity === 'rare' ? ' ★' : ''}</div>
    <div class="ctext">${esc(cardText(card))}</div>
    ${opts.key ? `<div class="key">${opts.key}</div>` : ''}
  </div>`;
}

const hpBar = (hp, max, cls = '') =>
  `<div class="hpbar ${cls}"><i style="width:${Math.max(0, (hp / max) * 100)}%"></i><b>${hp} / ${max}</b></div>`;

export function topbarHtml(run) {
  const relics = run.relics.map((id) =>
    `<span class="relic-chip" title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${RELICS[id].icon}</span>`).join('');
  return `<span class="logo">✦ EMBERLINE</span>
    <span class="stat"><span class="ico">❤</span>${hpBar(run.hp, run.maxHp)}</span>
    <span class="stat"><span class="ico">⬣</span>${run.gold} gold</span>
    <span class="stat"><span class="ico">♜</span>Floor ${Math.max(1, run.floor)} / 10</span>
    ${run.ascension ? `<span class="stat" style="color:#ff9db1">${'♨'.repeat(run.ascension + 1)} ${ASCENSIONS[run.ascension].name}</span>` : ''}
    <span class="stat">${relics}</span>
    <span class="spacer"></span>
    <button class="topbtn" data-action="deck">🂠 Deck (${run.deck.length})</button>
    <button class="topbtn" data-action="sound" title="Toggle sound">♪</button>`;
}

function statusChips(o, isPlayer, c) {
  const chips = [];
  const block = isPlayer ? c.playerBlock : o.block;
  if (block > 0) chips.push(`<span class="chip block">⬢ ${block} Block</span>`);
  if (!isPlayer && o.burn > 0) chips.push(`<span class="chip burn">♨ ${o.burn} Burn</span>`);
  const exposed = isPlayer ? c.playerExposed : o.exposed;
  const dimmed = isPlayer ? c.playerDimmed : o.dimmed;
  const strength = isPlayer ? c.playerStrength : o.strength;
  if (exposed > 0) chips.push(`<span class="chip bad">◎ ${exposed} Exposed</span>`);
  if (dimmed > 0) chips.push(`<span class="chip bad">☁ ${dimmed} Dimmed</span>`);
  if (strength > 0) chips.push(`<span class="chip good">♜ +${strength} Strength</span>`);
  return chips.join('');
}

const intentIcon = (intent) => ({ attack: '⚔', block: '⬢', buff: '▲', debuff: '▼' }[intent.kind]);

// ---------- screens ----------
export function titleHtml(run) {
  const asc = ASCENSIONS.map((a, i) =>
    `<button class="ascbtn ${run && run.ascension === i ? 'on' : ''}" data-action="asc-${i}">${'♨'.repeat(i + 1)} ${a.name}</button>`).join('');
  return `<div class="screen" style="justify-content:center;align-items:center;padding-bottom:30px">
    <div class="hero-glow">${heroSvg(190)}</div>
    <h1 class="title">EMBERLINE</h1>
    <p class="subtitle">A roguelike deckbuilder — carry the last lantern up a burning tower.</p>
    <div style="margin-top:26px;display:flex;gap:16px;align-items:center">
      <button class="bigbtn" data-action="start">▶ &nbsp;Start the Climb</button>
      <button class="topbtn" data-action="daily" style="font-size:22px;padding:14px 26px">☀ Daily Seed</button>
    </div>
    <div class="ascrow"><span>DIFFICULTY</span>${asc}</div>
    <div class="howto">
      <div><b>🂠 Build your deck</b><br>36 cards of sparks, ash and oil — draft 1 of 3 after every fight, upgrade at rests, purge at shops.</div>
      <div><b>⚔ Read the intents</b><br>Every enemy shows its next move. Block, burn, expose and drain them with 3 Energy a turn.</div>
      <div><b>♜ Climb the tower</b><br>Branching paths through elites, shops and shrines, 12 relics to find — the First Keeper waits at the top.</div>
    </div>
    <p class="subtitle" style="font-size:18px;margin-top:24px">Mouse or keys 1–9 to play cards · E ends turn · click an enemy to target</p>
  </div>`;
}

const burstHtml = () => Array.from({ length: 14 }, (_, i) => {
  const ang = (i / 14) * Math.PI * 2;
  const dist = 74 + (i % 4) * 26;
  return `<span class="spark" style="--dx:${Math.round(Math.cos(ang) * dist)}px;--dy:${Math.round(Math.sin(ang) * dist - 34)}px;animation-delay:${(i % 5) * 28}ms"></span>`;
}).join('');
const flamesHtml = () => `<div class="flames">${'<span></span>'.repeat(7)}</div>`;

export function combatHtml(run) {
  const c = run.combat;
  const enemies = c.enemies.map((e) => {
    const myFloaters = run.floaters.filter((f) => f.target === e.uid);
    const floaters = myFloaters
      .map((f, i) => `<div class="floater ${f.kind}" style="margin-left:${(i - (myFloaters.length - 1) / 2) * 96}px;margin-top:${i * 54}px">${esc(f.text)}</div>`).join('');
    const hit = myFloaters.some((f) => f.kind === 'dmg');
    if (e.hp <= 0) return `<div class="fighter enemy" style="opacity:.25">
      <div class="name">${esc(e.name)}</div>${enemySvg(e, 158)}<div class="shadow"></div>
      <div class="statusrow"><span class="chip">✕ defeated</span></div></div>`;
    const big = e.intent.kind === 'attack' && e.intent.value * (e.intent.hits || 1) >= 13;
    return `<div class="fighter enemy ${c.targetUid === e.uid ? 'targeted' : ''} ${hit ? 'hit' : ''}" data-enemy="${e.uid}">
      <div class="intent ${e.intent.kind} ${big ? 'big' : ''}">${intentIcon(e.intent)} ${esc(e.intent.label)}</div>
      <div class="name">${esc(e.name)}${e.elite ? ' ☠' : ''}${e.boss ? ' ♜' : ''}</div>
      <div class="sprite bob">${enemySvg(e, e.boss ? 234 : 196)}${e.burn > 0 ? flamesHtml() : ''}${hit ? `<div class="burst">${burstHtml()}</div>` : ''}</div>
      <div class="shadow"></div>
      ${hpBar(e.hp, e.maxHp, 'ehp')}
      <div class="statusrow">${statusChips(e, false, c)}</div>${floaters}</div>`;
  }).join('');
  const n = c.hand.length;
  const hand = c.hand.map((card, i) => cardHtml(card, {
    rot: (i - (n - 1) / 2) * 4.2, key: i + 1, deal: i,
    cls: `${cardCost(card) > c.energy ? 'unplayable' : ''} ${c.selectedUid === card.uid ? 'selected' : ''}`,
  })).join('');
  const heroFloaters = run.floaters.filter((f) => f.target === 'player')
    .map((f) => `<div class="floater ${f.kind}">${esc(f.text)}</div>`).join('');
  const heroHit = run.floaters.some((f) => f.target === 'player' && f.kind === 'hurt');
  return `<div class="screen">
    <div id="arena">
      <div class="fighter ${heroHit ? 'hit' : ''}" id="hero">
        <div class="name">The Lantern-Keeper</div>
        <div class="sprite bob hero-glow">${heroSvg(202)}${heroHit ? `<div class="burst">${burstHtml()}</div>` : ''}</div>
        <div class="shadow"></div>
        ${hpBar(run.hp, run.maxHp, 'ehp')}
        <div class="statusrow">${statusChips(null, true, c)}</div>${heroFloaters}
      </div>
      <div id="enemies">${enemies}</div>
    </div>
    <div id="message">${esc(run.message)}</div>
    <div id="handbar">
      <div id="energy"><div class="n">${c.energy}/${c.maxEnergy}</div><div class="t">ENERGY</div></div>
      <div class="pile" id="drawpile"><div class="stack">${c.drawPile.length}</div><div class="lbl">DRAW PILE</div></div>
      <div id="hand">${hand || '<p style="font-size:22px;color:#cdbfa8;padding-bottom:80px">Hand empty — end your turn.</p>'}</div>
      <div class="pile" id="discardpile"><div class="stack">${c.discardPile.length}</div><div class="lbl">DISCARD</div></div>
      <button id="endturn" data-action="endturn">END TURN ⏭</button>
    </div>
  </div>`;
}

export function mapHtml(run) {
  const reach = new Set(reachableNodes(run));
  const pos = (node) => ({
    x: node.cols === 1 ? 42 : 12 + (node.col / (node.cols - 1)) * 60,
    y: 93 - node.row * 9.4,
  });
  let lines = '';
  for (const node of run.map.nodes) for (const nextId of node.next) {
    const a = pos(node); const b = pos(nodeById(run, nextId));
    const hot = run.nodeId === node.id && reach.has(nextId);
    lines += `<line x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%"
      stroke="${hot ? '#ffd166' : 'rgba(255,220,180,.4)'}" stroke-width="${hot ? 5 : 3}"
      stroke-dasharray="${hot ? '' : '7 8'}" stroke-linecap="round"/>`;
  }
  const nodes = run.map.nodes.map((node) => {
    const p = pos(node); const meta = ROOM_META[node.type];
    const cls = ['mapnode', node.type, reach.has(node.id) ? 'reachable' : '',
      node.done && run.nodeId !== node.id ? 'done' : '', run.nodeId === node.id ? 'current' : ''].join(' ');
    return `<button class="${cls}" style="left:${p.x}%;top:${p.y}%;color:${meta.color}"
      ${reach.has(node.id) ? `data-node="${node.id}"` : 'disabled'} title="${meta.label}">
      <span class="ic">${meta.icon}</span><span class="lb">${meta.label}</span></button>`;
  }).join('');
  const legend = Object.values(ROOM_META).map((m) =>
    `<div style="color:${m.color}">${m.icon}&nbsp; ${m.label}</div>`).join('');
  return `<div class="screen">
    <div class="maphead"><h2>♜ The Burning Tower</h2>
      <p>Choose your next room — every path ends at the First Keeper.</p></div>
    <div id="mapwrap"><svg>${lines}</svg>${nodes}<div class="legend">${legend}</div></div>
  </div>`;
}

export function rewardHtml(run) {
  const r = run.reward;
  return `<div class="screen"><div class="panelwrap">
    <h2>⚔ Victory!</h2>
    <p class="sub">+${r.gold} gold${r.relic ? ` · Relic gained: <b>${RELICS[r.relic].icon} ${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text)}` : ''}<br>
    Choose <b>1 card</b> to add to your deck (${run.deck.length} cards):</p>
    <div class="choices">${r.cards.map((card) => cardHtml(card)).join('')}</div>
    <button class="topbtn" data-action="skip-reward" style="font-size:21px;padding:10px 30px">Skip — take no card</button>
  </div></div>`;
}

export function restHtml(run) {
  const heal = Math.round(run.maxHp * 0.3);
  return `<div class="screen"><div class="panelwrap">
    <h2>☾ A Quiet Landing</h2>
    <p class="sub">The stairwell is cool here. Your lantern steadies. HP ${run.hp} / ${run.maxHp}.</p>
    <div class="choices">
      <button class="choicebtn" data-action="rest-heal"><b>☾ Rest</b><span>Heal ${heal} HP (30% of max).</span></button>
      <button class="choicebtn" data-action="rest-upgrade"><b>✦ Temper a card</b><span>Upgrade a random card in your deck — stronger numbers, cheaper big cards.</span></button>
    </div>
  </div></div>`;
}

export function shopHtml(run) {
  const s = run.shop;
  const cards = s.cards.map((item, i) => `<div style="text-align:center">
      ${cardHtml(item.card, { cls: item.sold || run.gold < item.price ? 'unplayable' : '' })}
      <button class="topbtn" data-shop-card="${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}
        style="margin-top:14px;font-size:21px">${item.sold ? 'SOLD' : `⬣ ${item.price} gold`}</button></div>`).join('');
  return `<div class="screen"><div class="panelwrap">
    <h2>⬣ The Wick Merchant</h2>
    <p class="sub">"Fine sparks, keeper." &nbsp;You have <b>⬣ ${run.gold} gold</b>.</p>
    <div class="choices">${cards}</div>
    <div style="display:flex;gap:16px">
      ${s.relic ? `<button class="topbtn" data-action="shop-relic" ${run.gold < s.relicPrice ? 'disabled' : ''} style="font-size:20px;padding:12px 24px">
        ${RELICS[s.relic].icon} ${esc(RELICS[s.relic].name)} — ${s.relicPrice} gold</button>` : ''}
      <button class="topbtn" data-action="shop-heal" ${run.gold < s.healPrice ? 'disabled' : ''} style="font-size:20px;padding:12px 24px">❤ Heal 20 — ${s.healPrice} gold</button>
      <button class="topbtn" data-action="leave" style="font-size:20px;padding:12px 24px">Leave shop →</button>
    </div>
  </div></div>`;
}

export function eventHtml(run) {
  const ev = run.event;
  const body = ev.resolved
    ? `<p class="sub">${esc(ev.resolved)}</p>
       <button class="bigbtn" data-action="leave">Climb on →</button>`
    : `<div class="choices" style="flex-direction:column;gap:14px">
        ${ev.choices.map((choice, i) =>
          `<button class="choicebtn" style="width:640px" data-event="${i}"><span>${esc(choice.label)}</span></button>`).join('')}
       </div>`;
  return `<div class="screen"><div class="panelwrap">
    <h2>? ${esc(ev.title)}</h2><p class="sub">${esc(ev.body)}</p>${body}
  </div></div>`;
}

export function endHtml(run, won) {
  const s = run.stats;
  const score = runScore(run, won);
  let best = 0;
  try {
    best = Number(localStorage.getItem('emberline-best') || 0);
    if (score > best) { best = score; localStorage.setItem('emberline-best', String(best)); }
  } catch { /* storage optional */ }
  return `<div class="screen"><div class="panelwrap">
    <div class="hero-glow">${won ? heroSvg(170) : enemySvg({ name: 'The First Keeper', shape: 'boss', hue: 45 }, 170)}</div>
    <h2>${won ? '✦ THE TOWER IS LIT ✦' : '☁ The Lantern Goes Out'}</h2>
    <p class="sub">${won
      ? 'The First Keeper bows and steps aside. Dawn pours down the stairwell — the climb is yours.'
      : `Your flame dies on floor ${run.floor}. The tower keeps its secrets… this time.`}<br>
      <b style="color:var(--gold);font-size:30px">Score ${score.toLocaleString()}</b>
      <span style="color:var(--muted)">· ${ASCENSIONS[run.ascension].name} difficulty${best > score ? ` · best ${best.toLocaleString()}` : ' · new best!'}</span></p>
    <div class="summary">
      <div><b>${run.floor}</b><span>FLOOR REACHED</span></div>
      <div><b>${s.combats}</b><span>FIGHTS WON</span></div>
      <div><b>${run.deck.length}</b><span>CARDS IN DECK</span></div>
      <div><b>${s.cardsPlayed}</b><span>CARDS PLAYED</span></div>
      <div><b>${s.damageDealt}</b><span>DAMAGE DEALT</span></div>
      <div><b>${run.relics.length}</b><span>RELICS</span></div>
    </div>
    <button class="bigbtn" data-action="restart">↻ &nbsp;New Run</button>
  </div></div>`;
}

export function deckOverlayHtml(run) {
  const sorted = [...run.deck].sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  return `<h2>🂠 Your Deck — ${run.deck.length} cards</h2>
    <div id="deckgrid">${sorted.map((card) => cardHtml(card)).join('')}</div>
    <button class="bigbtn" data-action="close-deck" style="margin-top:24px;font-size:24px">Close</button>`;
}
