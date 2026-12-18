// Battle state and lane-clash rules. Three lanes, each favouring one suit:
// matching the lane adds +2 ATK, two of a suit in one lane triggers a Combo,
// a relic adds +1 to its suit, Guard soaks first, Pierce slips past Guard.

import { buildDeck, RELICS } from "./cards.js";

export const LANES = [
  { name: "Ember Shoal", suit: "ember" },
  { name: "Tide Channel", suit: "tide" },
  { name: "Gale Terrace", suit: "gale" },
];

export function seededRng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function newBattle(seed = 7) {
  const rng = seededRng(seed);
  const state = {
    screen: "title", turn: 1, selected: -1, message: "", floaters: [], lastPlayedUid: -1,
    player: { name: "You, Lantern Keeper", life: 40, energy: 3, energyMax: 3, hand: [], deck: buildDeck(rng), discard: [], relic: RELICS[3] },
    foe: { name: "Abyss Warden", life: 40, energy: 3, energyMax: 3, hand: [], deck: buildDeck(rng), discard: [], relic: RELICS[0] },
    lanes: LANES.map((l) => ({ ...l, mine: [], theirs: [] })),
    intent: null, winner: null,
    // Match statistics shown on the victory/defeat summary panel.
    stats: { damageDealt: 0, damageTaken: 0, combos: 0, cardsPlayed: 0, healing: 0 },
  };
  drawCards(state, state.player, 5);
  drawCards(state, state.foe, 5);
  return state;
}

export function drawCards(state, side, n) {
  for (let i = 0; i < n; i++) {
    if (side.deck.length === 0) { side.deck = side.discard.splice(0); }
    if (side.deck.length && side.hand.length < 7) side.hand.push(side.deck.pop());
  }
}

// Effective attack of one card where it stands: lane affinity + relic + Surge combo.
export function effectiveAtk(state, lane, card, owner) {
  let atk = card.atk;
  if (card.suit === lane.suit) atk += 2;
  if (owner.relic && owner.relic.suit === card.suit) atk += 1;
  const mates = (owner === state.player ? lane.mine : lane.theirs)
    .filter((c) => c.suit === card.suit && c.uid !== card.uid).length;
  if (mates >= 1) atk += card.keyword === "Surge" ? 3 : 1; // suit Combo
  return atk;
}

export function lanePower(state, lane, side) {
  const cards = side === "mine" ? lane.mine : lane.theirs;
  const owner = side === "mine" ? state.player : state.foe;
  return cards.reduce((sum, c) => sum + effectiveAtk(state, lane, c, owner), 0);
}

export function comboLabel(state, lane, side) {
  const cards = side === "mine" ? lane.mine : lane.theirs;
  const counts = {};
  for (const c of cards) counts[c.suit] = (counts[c.suit] || 0) + 1;
  const suit = Object.keys(counts).find((s) => counts[s] >= 2);
  return suit ? `COMBO ${suit.toUpperCase()} +${cards.some((c) => c.keyword === "Surge" && c.suit === suit) ? 3 : 1}` : "";
}

export function playCard(state, side, handIndex, laneIndex) {
  const owner = side === "mine" ? state.player : state.foe;
  const card = owner.hand[handIndex];
  if (!card || card.cost > owner.energy) return false;
  const lane = state.lanes[laneIndex];
  const row = side === "mine" ? lane.mine : lane.theirs;
  if (row.length >= 3) return false;
  owner.hand.splice(handIndex, 1);
  owner.energy -= card.cost;
  if (side === "mine") {
    state.stats.cardsPlayed++;
    if (row.some((c) => c.suit === card.suit)) state.stats.combos++;
  }
  row.push(card);
  state.lastPlayedUid = card.uid;
  if (card.keyword === "Mend") {
    const healed = Math.min(40, owner.life + 2) - owner.life;
    owner.life += healed;
    if (side === "mine") state.stats.healing += healed;
  }
  return true;
}

// Simultaneous clash in every lane. Attack chews through creatures (Guard
// first); what spills over hits the keeper's life, unless only Pierce got past.
export function resolveClash(state) {
  const events = [];
  state.lanes.forEach((lane, li) => {
    const myAtk = lanePower(state, lane, "mine");
    const foeAtk = lanePower(state, lane, "theirs");
    const spillToFoe = soakDamage(lane.theirs, myAtk, lane.mine.some((c) => c.keyword === "Pierce"));
    const spillToMe = soakDamage(lane.mine, foeAtk, lane.theirs.some((c) => c.keyword === "Pierce"));
    lane.mine = lane.mine.filter((c) => c.hpNow > 0);
    lane.theirs = lane.theirs.filter((c) => c.hpNow > 0);
    if (spillToFoe > 0) { state.foe.life -= spillToFoe; state.stats.damageDealt += spillToFoe; events.push({ lane: li, text: `-${spillToFoe}`, kind: "foe" }); }
    if (spillToMe > 0) { state.player.life -= spillToMe; state.stats.damageTaken += spillToMe; events.push({ lane: li, text: `-${spillToMe}`, kind: "me" }); }
  });
  state.floaters = events;
  if (state.foe.life <= 0) { state.winner = "player"; state.screen = "victory"; }
  else if (state.player.life <= 0) { state.winner = "foe"; state.screen = "defeat"; }
  return events;
}

function soakDamage(defenders, attack, hasPierce) {
  let left = attack;
  const ordered = [...defenders].sort((a, b) =>
    (b.keyword === "Guard") - (a.keyword === "Guard"));
  for (const c of ordered) {
    if (left <= 0) break;
    const dealt = Math.min(left, c.hpNow);
    c.hpNow -= dealt; left -= dealt;
    if (c.keyword === "Guard" && c.hpNow > 0 && !hasPierce) return 0; // Guard holds the lane
  }
  return left;
}

export function startNextTurn(state) {
  state.turn++;
  for (const side of [state.player, state.foe]) {
    side.energyMax = Math.min(6, side.energyMax + (state.turn % 2 === 1 ? 1 : 0));
    side.energy = side.energyMax;
    drawCards(state, side, 2);
  }
  state.selected = -1;
}
