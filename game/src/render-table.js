// Rendering the painted tide-table: opponent hand face-up on top, three
// lanes in the middle, your hand large at the bottom, life totals huge.

import { SUITS, suitMark, cardArt } from "./cards.js";
import { lanePower, comboLabel, effectiveAtk } from "./battle.js";
import { intentBannerText } from "./ai-opponent.js";
import { dealInAnimation, snapInAnimation, damageFloater, clashBurst } from "./animations.js";

export function cardHtml(state, card, size, opts = {}) {
  const suit = SUITS[card.suit];
  const lane = opts.lane;
  const atk = lane ? effectiveAtk(state, lane, card, opts.owner) : card.atk;
  const boosted = atk !== card.atk;
  const style = opts.justPlayed ? snapInAnimation() : (opts.dealIndex != null ? dealInAnimation(opts.dealIndex) : "");
  return `<article class="card card-${size} suit-${card.suit} ${opts.selected ? "selected" : ""} ${opts.dim ? "dim" : ""} ${opts.justPlayed ? "just-played" : ""}"
      style="--suit:${suit.colour};--deep:${suit.deep};${style}" ${opts.attrs || ""}>
    ${opts.selected ? `<div class="picked-tag">★ PICKED ★</div>` : ""}
    <div class="card-top"><span class="cost" title="Energy cost">${card.cost}</span>
      <span class="suit-mark">${suitMark(card.suit, size === "hand" ? 34 : 24)}</span></div>
    <h3 class="card-name">${card.name}</h3>
    <div class="card-art">${cardArt(card)}</div>
    <div class="keyword">${card.keyword}</div>
    <div class="card-stats"><span class="atk${boosted ? " boosted" : ""}">${atk}<small>ATK</small></span>
      <span class="hp">${card.hpNow}<small>HP</small></span></div>
  </article>`;
}

function energyPips(side) {
  let pips = "";
  for (let i = 0; i < side.energyMax; i++)
    pips += `<span class="pip ${i < side.energy ? "full" : ""}"></span>`;
  return `<div class="pips" aria-label="Energy ${side.energy} of ${side.energyMax}">${pips}</div>`;
}

function keeperPanel(side, label, foe) {
  return `<aside class="keeper ${foe ? "keeper-foe" : "keeper-you"}">
    <div class="keeper-name">${label}</div>
    <div class="life"><span class="heart">♥</span>${side.life}</div>
    <div class="life-label">LIFE</div>
    ${energyPips(side)}
    <div class="relic">◆ ${side.relic.name}<br><span>${side.relic.text}</span></div>
  </aside>`;
}

// Where should the picked card go? The table answers with a glowing lane:
// a suit-match lane (+2 ATK) first, else a Pierce card is pointed at the
// toughest Guard it can slip past. Readable counterplay, no guessing.
function targetLane(state) {
  const card = state.player.hand[state.selected];
  if (!card || card.cost > state.player.energy) return null;
  const suitLane = state.lanes.findIndex((l) => l.suit === card.suit && l.mine.length < 3);
  if (suitLane >= 0) return { lane: suitLane, label: "▶ PLAY HERE · SUIT +2" };
  if (card.keyword === "Pierce") {
    let best = -1, bestHp = -1;
    state.lanes.forEach((l, i) => {
      const guard = l.theirs.find((c) => c.keyword === "Guard");
      if (guard && guard.hpNow > bestHp && l.mine.length < 3) { best = i; bestHp = guard.hpNow; }
    });
    if (best >= 0) return { lane: best, label: "▶ PLAY HERE · PIERCE!" };
  }
  if (card.keyword === "Mend" && state.player.life < 40)
    return { lane: 1, label: "▶ MEND HEALS +2 ♥" };
  return null;
}

function laneHtml(state, lane, li) {
  const myPower = lanePower(state, lane, "mine");
  const foePower = lanePower(state, lane, "theirs");
  const suit = SUITS[lane.suit];
  const laneFloaters = state.floaters.filter((f) => f.lane === li);
  const floaters = laneFloaters.map((f) => damageFloater(f.text, f.kind)).join("");
  const clashing = laneFloaters.length > 0;
  const target = targetLane(state);
  const isTarget = target && target.lane === li;
  const row = (cards, owner, side) => cards.length
    ? cards.map((c) => cardHtml(state, c, "lane", { lane, owner, justPlayed: c.uid === state.lastPlayedUid })).join("")
    : `<div class="empty-slot">${side === "mine" ? "Play a card here" : "No Warden card"}</div>`;
  return `<section class="lane ${isTarget ? "target-lane" : ""} ${clashing ? "clashing" : ""}" data-lane="${li}" style="--suit:${suit.colour}">
    <header class="lane-head">${suitMark(lane.suit, 26)}<strong>${lane.name}</strong>
      <span class="lane-bonus">${suit.name} +2 ATK</span></header>
    <div class="lane-row theirs">${row(lane.theirs, state.foe, "theirs")}</div>
    <div class="clash-bar"><span class="power foe-power">${foePower}</span>
      <span class="clash-word">⚔ CLASH ⚔</span><span class="power my-power">${myPower}</span></div>
    <div class="lane-row mine">${row(lane.mine, state.player, "mine")}</div>
    <div class="combo-tags"><span>${comboLabel(state, lane, "theirs")}</span><span>${comboLabel(state, lane, "mine")}</span></div>
    ${isTarget ? `<div class="target-ribbon">${target.label}</div>` : ""}
    ${clashing ? clashBurst(suit.colour) : ""}
    ${floaters}
  </section>`;
}

export function battleHtml(state) {
  const foeHand = state.foe.hand.map((c, i) =>
    cardHtml(state, c, "foe", { dealIndex: i, dim: state.intent && state.intent.card.uid === c.uid })).join("");
  const myHand = state.player.hand.map((c, i) =>
    cardHtml(state, c, "hand", {
      dealIndex: i, selected: state.selected === i, dim: c.cost > state.player.energy,
      attrs: `data-hand="${i}" tabindex="0" role="button" aria-label="Play ${c.name}"`,
    })).join("");
  return `<div class="table">
    <header class="intent-banner"><span class="turn-badge">TURN ${state.turn}</span>
      <strong>${intentBannerText(state)}</strong>
      <span class="counter-hint">Counter it, race it, or combo!</span></header>
    <section class="foe-row">
      ${keeperPanel(state.foe, "ABYSS WARDEN", true)}
      <div class="foe-hand"><div class="row-label">WARDEN'S HAND — face up, read it!</div><div class="hand-row">${foeHand}</div></div>
      <aside class="deck-box"><div class="deck-count">${state.foe.deck.length}</div><div>WARDEN<br>DECK</div></aside>
    </section>
    <section class="lanes">${state.lanes.map((l, i) => laneHtml(state, l, i)).join("")}</section>
    <section class="player-row">
      ${keeperPanel(state.player, "YOU · LANTERN KEEPER", false)}
      <div class="my-hand"><div class="hand-row">${myHand}</div></div>
      <aside class="actions">
        <button id="end-turn" class="end-turn">END TURN ⚔</button>
        <p class="hint">Click a card, then a lane.<br>Keys 1–7 pick · Q W E play<br>Space ends the turn.</p>
        <p class="message">${state.message || ""}</p>
      </aside>
    </section>
  </div>`;
}
