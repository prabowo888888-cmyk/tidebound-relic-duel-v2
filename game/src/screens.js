// Title, victory and defeat screens: big type, a different showcase hand on
// every screen, and a match-stats summary panel when the duel ends.

import { makeCard } from "./cards.js";
import { cardHtml } from "./render-table.js";
import { lanternSparks, confettiRain, rainFall, flipInAnimation } from "./animations.js";

function showcaseCards(state, ids, size) {
  return ids
    .map((id, i) => `<div style="${flipInAnimation()};animation-delay:${i * 0.15}s">${cardHtml(state, makeCard(id), size)}</div>`)
    .join("");
}

// Title fan: five different relics arched like a dealt hand, Dawn Serpent
// raised in the middle. None of these five reappear on the end screens.
function titleFan(state) {
  const ids = ["kiln-golem", "abyss-ray", "dawn-serpent", "briar-stag", "gilded-owl"];
  const tilt = [-12, -6, 0, 6, 12], lift = [18, 6, 0, 6, 18];
  return ids.map((id, i) =>
    `<div class="fan-slot" style="transform:rotate(${tilt[i]}deg) translateY(${lift[i]}px);z-index:${i === 2 ? 3 : i < 2 ? i : 4 - i}">
       <div style="${flipInAnimation()};animation-delay:${i * 0.12}s">${cardHtml(state, makeCard(id), "fan")}</div>
     </div>`).join("");
}

// The duel in five numbers: how long it ran, how hard you hit, how often
// suits combined, how many cards you committed, and who was left standing.
function statsPanel(state, won) {
  const s = state.stats;
  const cells = [
    [state.turn, won ? "TURNS TO WIN" : "TURNS SURVIVED"],
    [s.damageDealt, "DAMAGE DEALT"],
    [s.combos, "COMBOS PLAYED"],
    [s.cardsPlayed, "CARDS PLAYED"],
    [won ? Math.max(0, state.player.life) : Math.max(0, state.foe.life),
     won ? "YOUR LIFE LEFT" : "WARDEN LIFE LEFT"],
  ];
  return `<div class="stats-panel ${won ? "stats-win" : "stats-lose"}">
    <div class="stats-head">⚔ MATCH SUMMARY ⚔</div>
    <div class="stats-row">${cells.map(([n, label]) =>
      `<div class="stat"><div class="stat-num">${n}</div><div class="stat-label">${label}</div></div>`).join("")}
    </div>
  </div>`;
}

export function titleHtml(state) {
  return `<div class="screen title-screen">
    <div class="moon" aria-hidden="true"></div>
    <p class="kicker">A THREE-LANE RELIC DUEL</p>
    <h1 class="game-title">TIDEBOUND<br><span>RELIC DUEL</span></h1>
    <p class="tagline">Read the Warden's intent. Counter the lane. Combo your suits. Guard the light.</p>
    <div class="showcase fan">${titleFan(state)}</div>
    <button id="start-game" class="big-button">▶ START THE DUEL</button>
    <p class="howto">🖱 Click a card, then a lane &nbsp;·&nbsp; ⌨ 1–7 pick, Q W E play, Space ends turn<br>
      Lane suit +2 ATK · two of a suit = COMBO · Guard soaks, Pierce slips past, Mend heals</p>
  </div>`;
}

export function victoryHtml(state) {
  return `<div class="screen victory-screen">${confettiRain()}${lanternSparks()}
    <p class="kicker">THE TIDE TURNS FOR YOU</p>
    <h1 class="end-title win">🏮 VICTORY!</h1>
    <p class="tagline">The Abyss Warden's lanterns gutter out — your relics hold the shore until dawn.</p>
    <div class="final-score"><span>YOU ♥ ${Math.max(0, state.player.life)}</span>
      <strong>—</strong><span>WARDEN ♥ ${Math.max(0, state.foe.life)}</span></div>
    ${statsPanel(state, true)}
    <div class="showcase">${showcaseCards(state, ["spark-fox", "tide-turtle", "gale-heron"], "end")}</div>
    <button id="play-again" class="big-button">↻ DUEL AGAIN</button>
  </div>`;
}

export function defeatHtml(state) {
  return `<div class="screen defeat-screen">${rainFall()}
    <p class="kicker">THE LIGHT GOES UNDER</p>
    <h1 class="end-title lose">🌊 DEFEAT</h1>
    <p class="tagline">The Warden floods every lane you left thin. Read the intent earlier — guard the weak shore.</p>
    <div class="final-score"><span>YOU ♥ ${Math.max(0, state.player.life)}</span>
      <strong>—</strong><span>WARDEN ♥ ${Math.max(0, state.foe.life)}</span></div>
    ${statsPanel(state, false)}
    <div class="showcase dim-showcase">${showcaseCards(state, ["ash-moth", "reef-eel", "seed-wisp"], "end")}</div>
    <button id="play-again" class="big-button">↻ TRY AGAIN</button>
  </div>`;
}
