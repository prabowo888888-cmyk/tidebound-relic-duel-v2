// The Abyss Warden telegraphs its next play before you commit, so every turn
// is a counter-pick: block the threatened lane, race another, or set a combo.

import { lanePower, playCard } from "./battle.js";

// Score every affordable card/lane pair the way a player reads the board:
// favour lane affinity, suit combos, and lanes it is currently losing.
export function planIntent(state) {
  const foe = state.foe;
  let best = null;
  foe.hand.forEach((card, hi) => {
    if (card.cost > foe.energy) return;
    state.lanes.forEach((lane, li) => {
      if (lane.theirs.length >= 3) return;
      let score = card.atk * 2 + card.hp;
      if (card.suit === lane.suit) score += 5;
      if (lane.theirs.some((c) => c.suit === card.suit)) score += 4;
      if (lanePower(state, lane, "mine") > lanePower(state, lane, "theirs")) score += 3;
      if (card.keyword === "Guard" && lane.mine.length) score += 3;
      if (!best || score > best.score) best = { handIndex: hi, laneIndex: li, card, score };
    });
  });
  state.intent = best
    ? { card: best.card, laneIndex: best.laneIndex, laneName: state.lanes[best.laneIndex].name }
    : null;
  return state.intent;
}

// After you end your turn the Warden plays its telegraphed card, then spends
// leftover energy on a second readable play if one fits.
export function foeTakeTurn(state) {
  const played = [];
  const first = planIntent(state);
  if (first) {
    const hi = state.foe.hand.indexOf(first.card);
    if (hi >= 0 && playCard(state, "theirs", hi, first.laneIndex)) played.push(first.card.name);
  }
  const second = planIntent(state);
  if (second && state.foe.energy >= second.card.cost) {
    const hi = state.foe.hand.indexOf(second.card);
    if (hi >= 0 && playCard(state, "theirs", hi, second.laneIndex)) played.push(second.card.name);
  }
  planIntent(state);
  return played;
}

export function intentBannerText(state) {
  if (!state.intent) return "Warden gathers the tide…";
  const c = state.intent.card;
  return `Opponent intends: ${c.name} ${c.atk}/${c.hp} → ${state.intent.laneName}`;
}
