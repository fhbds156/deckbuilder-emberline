// Emberline — card, enemy, relic and event definitions.
// A lantern-keeper climbs a burning tower: cards are sparks, ash and oil.
// Every number the engine needs lives here so balance is readable at a glance.

export const CARD_TYPES = {
  attack: { label: 'ATTACK', hue: 18 },
  skill: { label: 'SKILL', hue: 174 },
  power: { label: 'POWER', hue: 268 },
};

// fx vocabulary understood by engine.js:
//   dmg, hits, block, draw, energy, burn (damage at enemy turn start),
//   exposed (takes +50% attack damage), dimmed (deals 25% less),
//   strength (permanent +attack), heal, exhaustSelf, all (hits every enemy),
//   lifesteal (heal equal to damage dealt), retain (stays in hand at turn end),
//   ethereal (exhausts if still in hand at turn end)
export const CARDS = {
  spark:      { name: 'Spark Strike', type: 'attack', cost: 1, icon: '✦', rarity: 'starter', fx: { dmg: 7 }, text: 'Deal 7 damage.' },
  guard:      { name: 'Ash Guard', type: 'skill', cost: 1, icon: '⬢', rarity: 'starter', fx: { block: 6 }, text: 'Gain 6 Block.' },
  flare:      { name: 'Flare Jab', type: 'attack', cost: 0, icon: '➤', rarity: 'starter', fx: { dmg: 3 }, text: 'Deal 3 damage.' },
  kindle:     { name: 'Kindle', type: 'skill', cost: 1, icon: '♨', rarity: 'common', fx: { burn: 4 }, text: 'Apply 4 Burn.' },
  oil_slick:  { name: 'Oil Slick', type: 'skill', cost: 1, icon: '◍', rarity: 'common', fx: { exposed: 2 }, text: 'Apply 2 Exposed.' },
  smoke_veil: { name: 'Smoke Veil', type: 'skill', cost: 1, icon: '☁', rarity: 'common', fx: { block: 4, dimmed: 2 }, text: 'Gain 4 Block. Apply 2 Dimmed.' },
  twin_spark: { name: 'Twin Sparks', type: 'attack', cost: 1, icon: '✧', rarity: 'common', fx: { dmg: 4, hits: 2 }, text: 'Deal 4 damage twice.' },
  lantern_oil:{ name: 'Lantern Oil', type: 'skill', cost: 0, icon: '⚱', rarity: 'common', fx: { energy: 1, exhaustSelf: true }, text: 'Gain 1 Energy. Exhaust.' },
  deep_breath:{ name: 'Deep Breath', type: 'skill', cost: 1, icon: '◎', rarity: 'common', fx: { draw: 2 }, text: 'Draw 2 cards.' },
  cinder_wall:{ name: 'Cinder Wall', type: 'skill', cost: 2, icon: '▦', rarity: 'common', fx: { block: 12 }, text: 'Gain 12 Block.' },
  ember_arc:  { name: 'Ember Arc', type: 'attack', cost: 2, icon: '⌒', rarity: 'common', fx: { dmg: 9, burn: 2 }, text: 'Deal 9 damage. Apply 2 Burn.' },
  stoke:      { name: 'Stoke the Flame', type: 'power', cost: 1, icon: '♜', rarity: 'uncommon', fx: { strength: 2 }, text: 'Gain 2 Strength.' },
  backdraft:  { name: 'Backdraft', type: 'attack', cost: 2, icon: '≋', rarity: 'uncommon', fx: { dmg: 7, all: true, draw: 1 }, text: 'Deal 7 damage to ALL enemies. Draw 1.' },
  glass_shard:{ name: 'Glass Shard', type: 'attack', cost: 1, icon: '◆', rarity: 'uncommon', fx: { dmg: 8, exposed: 1 }, text: 'Deal 8 damage. Apply 1 Exposed.' },
  second_wind:{ name: 'Second Wind', type: 'skill', cost: 1, icon: '✿', rarity: 'uncommon', fx: { heal: 4, exhaustSelf: true }, text: 'Heal 4 HP. Exhaust.' },
  iron_wick:  { name: 'Iron Wick', type: 'power', cost: 2, icon: '⚓', rarity: 'uncommon', fx: { blockPerTurn: 4 }, text: 'At turn start, gain 4 Block.' },
  wildfire:   { name: 'Wildfire', type: 'skill', cost: 2, icon: '♨', rarity: 'uncommon', fx: { burn: 6, all: true }, text: 'Apply 6 Burn to ALL enemies.' },
  phoenix:    { name: 'Phoenix Dive', type: 'attack', cost: 3, icon: '🦅', rarity: 'rare', fx: { dmg: 22 }, text: 'Deal 22 damage.' },
  inferno:    { name: 'Inferno Heart', type: 'power', cost: 2, icon: '♥', rarity: 'rare', fx: { strength: 3, burnAllPerTurn: 3 }, text: 'Gain 3 Strength. Each turn, ALL enemies gain 3 Burn.' },
  nova:       { name: 'Lantern Nova', type: 'attack', cost: 3, icon: '✺', rarity: 'rare', fx: { dmg: 14, all: true, exposed: 2 }, text: 'Deal 14 damage to ALL enemies. Apply 2 Exposed.' },
  aegis:      { name: 'Aegis of Ash', type: 'skill', cost: 2, icon: '⬣', rarity: 'rare', fx: { block: 16, draw: 1 }, text: 'Gain 16 Block. Draw 1.' },
  comet:      { name: 'Comet Tail', type: 'attack', cost: 2, icon: '☄', rarity: 'rare', fx: { dmg: 5, hits: 3 }, text: 'Deal 5 damage 3 times.' },
  soot_step:  { name: 'Soot Step', type: 'skill', cost: 0, icon: '➳', rarity: 'common', fx: { block: 3, draw: 1 }, text: 'Gain 3 Block. Draw 1.' },
  coal_toss:  { name: 'Coal Toss', type: 'attack', cost: 1, icon: '●', rarity: 'common', fx: { dmg: 5, dimmed: 1 }, text: 'Deal 5 damage. Apply 1 Dimmed.' },
  ember_bite: { name: 'Ember Bite', type: 'attack', cost: 1, icon: '♞', rarity: 'common', fx: { dmg: 5, lifesteal: true }, text: 'Deal 5 damage. Heal equal to damage dealt.' },
  patient_flame:{ name: 'Patient Flame', type: 'skill', cost: 1, icon: '☾', rarity: 'common', fx: { block: 7, retain: true }, text: 'Retain. Gain 7 Block.' },
  ash_dart:   { name: 'Ash Dart', type: 'attack', cost: 0, icon: '➶', rarity: 'common', fx: { dmg: 2, draw: 1, ethereal: true }, text: 'Ethereal. Deal 2 damage. Draw 1.' },
  oil_lamp:   { name: 'Oil Lamp', type: 'skill', cost: 0, icon: '⚗', rarity: 'common', fx: { energy: 1, draw: 1, exhaustSelf: true }, text: 'Gain 1 Energy. Draw 1. Exhaust.' },
  cinder_kick:{ name: 'Cinder Kick', type: 'attack', cost: 1, icon: '➹', rarity: 'common', fx: { dmg: 6, burn: 1 }, text: 'Deal 6 damage. Apply 1 Burn.' },
  vampiric_wick:{ name: 'Vampiric Wick', type: 'attack', cost: 2, icon: '♥', rarity: 'uncommon', fx: { dmg: 10, lifesteal: true }, text: 'Deal 10 damage. Heal equal to damage dealt.' },
  smolder:    { name: 'Smoldering Heart', type: 'power', cost: 2, icon: '♨', rarity: 'uncommon', fx: { burnAllPerTurn: 2, blockPerTurn: 2 }, text: 'Each turn, ALL enemies gain 2 Burn. At turn start, gain 2 Block.' },
  flash_point:{ name: 'Flash Point', type: 'attack', cost: 2, icon: '✺', rarity: 'uncommon', fx: { dmg: 4, hits: 2, burn: 2 }, text: 'Deal 4 damage twice. Apply 2 Burn.' },
  guardian_ash:{ name: 'Guardian Ash', type: 'skill', cost: 2, icon: '⬣', rarity: 'uncommon', fx: { block: 11, retain: true }, text: 'Retain. Gain 11 Block.' },
  sunfall:    { name: 'Sunfall', type: 'attack', cost: 3, icon: '☀', rarity: 'rare', fx: { dmg: 16, all: true, burn: 4 }, text: 'Deal 16 damage to ALL enemies. Apply 4 Burn to ALL enemies.' },
  eternal_flame:{ name: 'Eternal Flame', type: 'power', cost: 3, icon: '♜', rarity: 'rare', fx: { strength: 2, blockPerTurn: 3, burnAllPerTurn: 2 }, text: 'Gain 2 Strength. At turn start, gain 3 Block. Each turn, ALL enemies gain 2 Burn.' },
  heart_of_coals:{ name: 'Heart of Coals', type: 'attack', cost: 2, icon: '♦', rarity: 'rare', fx: { dmg: 12, lifesteal: true, block: 6 }, text: 'Deal 12 damage. Heal equal to damage dealt. Gain 6 Block.' },
};

export const STARTER_DECK = [
  'spark', 'spark', 'spark', 'spark', 'guard', 'guard', 'guard', 'guard', 'flare', 'kindle',
];

// Enemy intent patterns cycle. kind: attack | block | buff | debuff | summon-less specials.
export const ENEMIES = {
  cinder_wisp: { name: 'Cinder Wisp', hp: 22, shape: 'wisp', hue: 28, pattern: [
    { kind: 'attack', value: 6, label: 'Attack 6' }, { kind: 'attack', value: 4, hits: 2, label: 'Attack 4×2' },
    { kind: 'debuff', status: 'dimmed', value: 1, label: 'Dim you' } ] },
  ash_hound: { name: 'Ash Hound', hp: 30, shape: 'hound', hue: 210, pattern: [
    { kind: 'attack', value: 7, label: 'Attack 7' }, { kind: 'buff', status: 'strength', value: 2, label: 'Gain Strength' },
    { kind: 'attack', value: 9, label: 'Attack 9' } ] },
  soot_moth: { name: 'Soot Moth', hp: 20, shape: 'moth', hue: 280, pattern: [
    { kind: 'debuff', status: 'exposed', value: 1, label: 'Expose you' }, { kind: 'attack', value: 8, label: 'Attack 8' },
    { kind: 'attack', value: 5, label: 'Attack 5' } ] },
  kiln_golem: { name: 'Kiln Golem', hp: 44, shape: 'golem', hue: 12, pattern: [
    { kind: 'block', value: 10, label: 'Gain 10 Block' }, { kind: 'attack', value: 11, label: 'Attack 11' },
    { kind: 'attack', value: 8, label: 'Attack 8' } ] },
  stair_knight: { name: 'Stair Knight', hp: 38, shape: 'knight', hue: 200, pattern: [
    { kind: 'attack', value: 10, label: 'Attack 10' }, { kind: 'block', value: 8, label: 'Gain 8 Block' },
    { kind: 'attack', value: 6, hits: 2, label: 'Attack 6×2' } ] },
  bell_wraith: { name: 'Bell Wraith', hp: 34, shape: 'wraith', hue: 160, pattern: [
    { kind: 'attack', value: 8, label: 'Attack 8' }, { kind: 'debuff', status: 'dimmed', value: 2, label: 'Dim you' },
    { kind: 'attack', value: 12, label: 'Attack 12' } ] },
  ember_imp: { name: 'Ember Imp', hp: 18, shape: 'wisp', hue: 45, pattern: [
    { kind: 'attack', value: 5, hits: 2, label: 'Attack 5×2' }, { kind: 'buff', status: 'strength', value: 2, label: 'Gain Strength' },
    { kind: 'attack', value: 7, label: 'Attack 7' } ] },
  chimney_bat: { name: 'Chimney Bat', hp: 24, shape: 'moth', hue: 205, pattern: [
    { kind: 'attack', value: 6, label: 'Attack 6' }, { kind: 'attack', value: 4, hits: 3, label: 'Attack 4×3' },
    { kind: 'debuff', status: 'exposed', value: 1, label: 'Expose you' } ] },
  ash_acolyte: { name: 'Ash Acolyte', hp: 36, shape: 'wraith', hue: 282, pattern: [
    { kind: 'buff', status: 'strength', value: 3, label: 'Gain Strength' }, { kind: 'attack', value: 9, label: 'Attack 9' },
    { kind: 'block', value: 12, label: 'Gain 12 Block' }, { kind: 'attack', value: 11, label: 'Attack 11' } ] },
  tar_brute: { name: 'Tar Brute', hp: 52, shape: 'golem', hue: 132, pattern: [
    { kind: 'attack', value: 13, label: 'Attack 13' }, { kind: 'block', value: 14, label: 'Gain 14 Block' },
    { kind: 'attack', value: 7, hits: 2, label: 'Attack 7×2' } ] },
  // Elites: bigger, meaner, drop a relic.
  furnace_brute: { name: 'Furnace Brute', hp: 72, shape: 'golem', hue: 4, elite: true, pattern: [
    { kind: 'attack', value: 12, label: 'Attack 12' }, { kind: 'buff', status: 'strength', value: 3, label: 'Gain Strength' },
    { kind: 'attack', value: 8, hits: 2, label: 'Attack 8×2' }, { kind: 'block', value: 12, label: 'Gain 12 Block' } ] },
  mirror_duelist: { name: 'Mirror Duelist', hp: 62, shape: 'knight', hue: 320, elite: true, pattern: [
    { kind: 'attack', value: 8, hits: 2, label: 'Attack 8×2' }, { kind: 'debuff', status: 'exposed', value: 2, label: 'Expose you' },
    { kind: 'attack', value: 14, label: 'Attack 14' } ] },
  gilded_warden: { name: 'Gilded Warden', hp: 84, shape: 'knight', hue: 45, elite: true, pattern: [
    { kind: 'block', value: 16, label: 'Gain 16 Block' }, { kind: 'attack', value: 15, label: 'Attack 15' },
    { kind: 'attack', value: 6, hits: 3, label: 'Attack 6×3' }, { kind: 'buff', status: 'strength', value: 2, label: 'Gain Strength' } ] },
  // The boss at the top of the tower.
  first_keeper: { name: 'The First Keeper', hp: 118, shape: 'boss', hue: 45, boss: true, pattern: [
    { kind: 'attack', value: 13, label: 'Attack 13' }, { kind: 'debuff', status: 'dimmed', value: 2, label: 'Dim you' },
    { kind: 'attack', value: 8, hits: 3, label: 'Attack 8×3' }, { kind: 'buff', status: 'strength', value: 2, label: 'Gain Strength' },
    { kind: 'attack', value: 17, label: 'Attack 17' }, { kind: 'block', value: 15, label: 'Gain 15 Block' } ] },
};

export const RELICS = {
  brass_key:   { name: 'Brass Key', icon: '⚿', text: 'Start each combat with 6 Block.' },
  oil_flask:   { name: 'Oil Flask', icon: '⚱', text: 'Gain 1 extra Energy on turn 1.' },
  ember_charm: { name: 'Ember Charm', icon: '✦', text: 'Heal 4 HP after each combat.' },
  gilded_wick: { name: 'Gilded Wick', icon: '♛', text: 'Gain 25% more gold.' },
  iron_lantern:{ name: 'Iron Lantern', icon: '⬢', text: '+12 Max HP. Heal 12 now.' },
  twin_lens:   { name: 'Twin Lens', icon: '◎', text: 'Draw 1 extra card on turn 1.' },
  cinder_heart:{ name: 'Cinder Heart', icon: '♥', text: 'Enemies start each combat with 3 Burn.' },
  soot_cloak:  { name: 'Soot Cloak', icon: '☁', text: 'Enemies start each combat with 1 Exposed.' },
  glass_lantern:{ name: 'Glass Lantern', icon: '✧', text: 'Start each combat with 2 Strength.' },
  warm_stone:  { name: 'Warm Stone', icon: '●', text: 'Heal 2 HP at the start of each turn.' },
  miser_purse: { name: 'Miser Purse', icon: '⬣', text: 'After each combat, gain gold equal to 10% of your gold (max 25).' },
  phoenix_feather:{ name: 'Phoenix Feather', icon: '🦅', text: 'The first time you would die, revive at half HP instead.' },
};

export const EVENTS = [
  { title: 'A Door of Warm Glass', body: 'Behind the glass, a previous keeper left supplies — and a warning scratched in soot.',
    choices: [
      { label: 'Take the supplies (+60 gold)', fx: { gold: 60 } },
      { label: 'Read the warning (upgrade a random card)', fx: { upgradeRandom: true } },
      { label: 'Walk on (heal 6)', fx: { heal: 6 } } ] },
  { title: 'The Stairwell Shrine', body: 'A niche of unlit candles. Your lantern flame leans toward them, hungry.',
    choices: [
      { label: 'Light them all (lose 6 HP, gain a relic)', fx: { hp: -6, relic: true } },
      { label: 'Light one (heal 10)', fx: { heal: 10 } },
      { label: 'Leave them dark (gain 30 gold)', fx: { gold: 30 } } ] },
  { title: 'A Merchant of Smoke', body: '"Cards for coin, keeper. No refunds, no questions."',
    choices: [
      { label: 'Buy a mystery card (40 gold)', fx: { gold: -40, randomCard: true } },
      { label: 'Sell a memory (+50 gold, lose 4 HP)', fx: { gold: 50, hp: -4 } },
      { label: 'Decline (heal 4)', fx: { heal: 4 } } ] },
  { title: 'The Oil Cistern', body: 'A cistern of lamp oil, still warm. Something glints at the bottom.',
    choices: [
      { label: 'Dive for it (lose 5 HP, gain a relic)', fx: { hp: -5, relic: true } },
      { label: 'Skim the surface (+45 gold)', fx: { gold: 45 } },
      { label: 'Fill your lantern (heal 12)', fx: { heal: 12 } } ] },
  { title: 'A Keeper\'s Grave', body: 'A neat cairn on the landing. Their deck is buried with them, cards fanned like a hand still waiting.',
    choices: [
      { label: 'Take a card (random card)', fx: { randomCard: true } },
      { label: 'Study the fan (upgrade a random card)', fx: { upgradeRandom: true } },
      { label: 'Leave an offering (-20 gold, heal 14)', fx: { gold: -20, heal: 14 } } ] },
  { title: 'The Singing Chimney', body: 'Wind through the flue hums an old keeper\'s song. Your flame dances in time.',
    choices: [
      { label: 'Sing along (heal 8, +30 gold)', fx: { heal: 8, gold: 30 } },
      { label: 'Climb inside (lose 7 HP, upgrade a card)', fx: { hp: -7, upgradeRandom: true } },
      { label: 'Hurry past (+40 gold)', fx: { gold: 40 } } ] },
];

export const ROOM_META = {
  combat: { label: 'Combat', icon: '⚔', color: '#ff7a45' },
  elite:  { label: 'Elite', icon: '☠', color: '#ff4d6d' },
  rest:   { label: 'Rest', icon: '☾', color: '#4dd0a6' },
  shop:   { label: 'Shop', icon: '⬣', color: '#ffd166' },
  event:  { label: 'Event', icon: '?', color: '#b388ff' },
  boss:   { label: 'BOSS', icon: '♜', color: '#ff3355' },
};
