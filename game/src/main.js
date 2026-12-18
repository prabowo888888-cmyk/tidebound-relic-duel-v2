// Boot, input and turn flow for Tidebound Relic Duel (mouse + keyboard).
// A ?shot= query stages a deterministic scene so screenshots are real renders.

import { newBattle, playCard, resolveClash, startNextTurn } from "./battle.js";
import { planIntent, foeTakeTurn } from "./ai-opponent.js";
import { makeCard } from "./cards.js";
import { battleHtml } from "./render-table.js";
import { titleHtml, victoryHtml, defeatHtml } from "./screens.js";
import * as sfx from "./audio.js";

const root = document.getElementById("app");
let state = newBattle(7);
planIntent(state);

function render() {
  root.innerHTML =
    state.screen === "title" ? titleHtml(state)
    : state.screen === "victory" ? victoryHtml(state)
    : state.screen === "defeat" ? defeatHtml(state)
    : battleHtml(state);
  bindControls();
  fitStage();
}

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  root.style.transform = `translate(-50%,-50%) scale(${scale})`;
}
addEventListener("resize", fitStage);

function startDuel() {
  state = newBattle((Date.now() % 100000) + 3);
  state.screen = "battle";
  state.message = "The Warden shows its hand. Counter the intent!";
  planIntent(state);
  sfx.playCardSound();
  render();
}

function tryPlay(laneIndex) {
  if (state.screen !== "battle" || state.selected < 0) return;
  const card = state.player.hand[state.selected];
  if (playCard(state, "mine", state.selected, laneIndex)) {
    state.message = `${card.name} takes ${state.lanes[laneIndex].name}!`;
    state.selected = -1;
    sfx.playCardSound();
  } else {
    state.message = card && card.cost > state.player.energy
      ? `Need ${card.cost} energy for ${card.name}.` : "That lane is full (3 cards).";
    sfx.hurtSound();
  }
  render();
}

function endTurn() {
  if (state.screen !== "battle") return;
  const played = foeTakeTurn(state);
  state.message = played.length ? `Warden plays ${played.join(" + ")}. Lanes clash!` : "Lanes clash!";
  sfx.clashSound();
  render();
  setTimeout(() => {
    const events = resolveClash(state);
    if (events.some((e) => e.kind === "me")) sfx.hurtSound();
    if (state.screen === "victory") sfx.winFanfare();
    if (state.screen === "defeat") sfx.loseDirge();
    if (state.screen === "battle") { startNextTurn(state); planIntent(state); }
    render();
    setTimeout(() => { state.floaters = []; if (state.screen === "battle") render(); }, 1600);
  }, 650);
}

function bindControls() {
  document.getElementById("start-game")?.addEventListener("click", startDuel);
  document.getElementById("play-again")?.addEventListener("click", startDuel);
  document.getElementById("end-turn")?.addEventListener("click", endTurn);
  root.querySelectorAll("[data-hand]").forEach((el) => {
    const pick = () => { state.selected = Number(el.dataset.hand); sfx.selectSound(); render(); };
    el.addEventListener("click", pick);
    el.addEventListener("keydown", (e) => { if (e.key === "Enter") pick(); });
  });
  root.querySelectorAll("[data-lane]").forEach((el) =>
    el.addEventListener("click", () => tryPlay(Number(el.dataset.lane))));
}

addEventListener("keydown", (e) => {
  if (state.screen !== "battle") {
    if (e.key === "Enter" || e.key === " ") startDuel();
    return;
  }
  if (e.key >= "1" && e.key <= "7") {
    const i = Number(e.key) - 1;
    if (i < state.player.hand.length) { state.selected = i; sfx.selectSound(); render(); }
  } else if ("qwe".includes(e.key.toLowerCase())) tryPlay("qwe".indexOf(e.key.toLowerCase()));
  else if (e.key === " " || e.key === "Enter") { e.preventDefault(); endTurn(); }
});

// Deterministic staged scenes for screenshots: the game's own rendering,
// a fixed mid-battle board, fixed final scores. No compositing involved.
function stageShot(kind) {
  state = newBattle(7);
  state.turn = 6;
  state.player.life = 21; state.foe.life = 17;
  state.player.energy = 2; state.player.energyMax = 5;
  state.foe.energy = 4; state.foe.energyMax = 5;
  const put = (lane, side, id, hp) => {
    const c = makeCard(id); if (hp) c.hpNow = hp;
    state.lanes[lane][side].push(c); return c;
  };
  put(0, "theirs", "cinder-crab"); put(0, "theirs", "ash-moth");
  put(0, "mine", "spark-fox"); put(0, "mine", "kiln-golem", 5);
  put(1, "theirs", "abyss-ray", 3);
  put(1, "mine", "tide-turtle"); put(1, "mine", "reef-eel");
  put(2, "theirs", "briar-stag", 4);
  put(2, "mine", "gale-heron");
  const lastPlayed = put(2, "mine", "seed-wisp");
  state.foe.hand = ["dawn-serpent", "foam-sprite", "storm-kite", "lamp-fish"].map(makeCard);
  state.player.hand = ["dawn-serpent", "gilded-owl", "abyss-ray", "briar-stag", "foam-sprite"].map(makeCard);
  state.selected = 1;
  state.lastPlayedUid = lastPlayed.uid;
  state.message = "Gilded Owl picked — Pierce or combo?";
  planIntent(state);
  state.intent = { card: state.foe.hand[0], laneIndex: 1, laneName: "Tide Channel" };
  // Frozen mid-clash: every lane just burst, damage still floating. The
  // numbers match who is winning each lane (15v14, 8v13, 7v12).
  state.floaters = [
    { lane: 0, text: "-4", kind: "me" },
    { lane: 1, text: "-5", kind: "foe" },
    { lane: 2, text: "-7", kind: "foe" },
  ];
  state.stats = { damageDealt: 23, damageTaken: 19, combos: 3, cardsPlayed: 11, healing: 2 };
  state.screen = kind === "battle" ? "battle" : kind;
  if (kind === "victory") {
    state.turn = 9; state.player.life = 14; state.foe.life = 0;
    state.stats = { damageDealt: 47, damageTaken: 26, combos: 6, cardsPlayed: 17, healing: 4 };
  }
  if (kind === "defeat") {
    state.turn = 8; state.player.life = 0; state.foe.life = 12;
    state.stats = { damageDealt: 31, damageTaken: 40, combos: 4, cardsPlayed: 14, healing: 2 };
  }
  document.body.classList.add("shot-mode");
  render();
}

const shot = new URLSearchParams(location.search).get("shot");
if (shot) stageShot(shot); else render();
