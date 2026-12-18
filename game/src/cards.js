// Card catalogue for Tidebound Relic Duel: four suits told apart by colour AND shape,
// every creature with a cost, attack, health and one keyword a player can plan around.

export const SUITS = {
  tide:    { name: "Tide",    colour: "#1d7fd1", deep: "#0b3d6e", shape: "wave" },
  ember:   { name: "Ember",   colour: "#e2541e", deep: "#7a2408", shape: "flame" },
  gale:    { name: "Gale",    colour: "#1f9d63", deep: "#0a5230", shape: "leaf" },
  lantern: { name: "Lantern", colour: "#d99a06", deep: "#7a5200", shape: "diamond" },
};

// keyword: Guard soaks lane damage first - Surge hits harder in a suit combo -
// Mend heals your keeper when played - Pierce slips past Guard to the life total.
export const CARD_POOL = [
  { id: "reef-eel",      name: "Reef Eel",      suit: "tide",    cost: 1, atk: 3, hp: 2, keyword: "Surge",  art: "eel" },
  { id: "tide-turtle",   name: "Tide Turtle",   suit: "tide",    cost: 2, atk: 2, hp: 6, keyword: "Guard",  art: "turtle" },
  { id: "foam-sprite",   name: "Foam Sprite",   suit: "tide",    cost: 1, atk: 2, hp: 3, keyword: "Mend",   art: "sprite" },
  { id: "abyss-ray",     name: "Abyss Ray",     suit: "tide",    cost: 3, atk: 5, hp: 4, keyword: "Pierce", art: "ray" },
  { id: "cinder-crab",   name: "Cinder Crab",   suit: "ember",   cost: 1, atk: 3, hp: 3, keyword: "Guard",  art: "crab" },
  { id: "ash-moth",      name: "Ash Moth",      suit: "ember",   cost: 1, atk: 4, hp: 1, keyword: "Surge",  art: "moth" },
  { id: "kiln-golem",    name: "Kiln Golem",    suit: "ember",   cost: 3, atk: 4, hp: 7, keyword: "Guard",  art: "golem" },
  { id: "spark-fox",     name: "Spark Fox",     suit: "ember",   cost: 2, atk: 4, hp: 3, keyword: "Pierce", art: "fox" },
  { id: "gale-heron",    name: "Gale Heron",    suit: "gale",    cost: 2, atk: 3, hp: 4, keyword: "Surge",  art: "heron" },
  { id: "briar-stag",    name: "Briar Stag",    suit: "gale",    cost: 3, atk: 5, hp: 5, keyword: "Guard",  art: "stag" },
  { id: "seed-wisp",     name: "Seed Wisp",     suit: "gale",    cost: 1, atk: 1, hp: 3, keyword: "Mend",   art: "wisp" },
  { id: "storm-kite",    name: "Storm Kite",    suit: "gale",    cost: 2, atk: 5, hp: 2, keyword: "Pierce", art: "kite" },
  { id: "lamp-fish",     name: "Lamp Fish",     suit: "lantern", cost: 1, atk: 2, hp: 4, keyword: "Mend",   art: "fish" },
  { id: "relic-keeper",  name: "Relic Keeper",  suit: "lantern", cost: 2, atk: 3, hp: 5, keyword: "Guard",  art: "keeper" },
  { id: "dawn-serpent",  name: "Dawn Serpent",  suit: "lantern", cost: 4, atk: 7, hp: 6, keyword: "Surge",  art: "serpent" },
  { id: "gilded-owl",    name: "Gilded Owl",    suit: "lantern", cost: 2, atk: 4, hp: 3, keyword: "Pierce", art: "owl" },
];

export const RELICS = [
  { id: "tide-bell",    name: "Tide Bell",    suit: "tide",    text: "Tide cards +1 ATK" },
  { id: "ember-core",   name: "Ember Core",   suit: "ember",   text: "Ember cards +1 ATK" },
  { id: "gale-chime",   name: "Gale Chime",   suit: "gale",    text: "Gale cards +1 ATK" },
  { id: "sun-lantern",  name: "Sun Lantern",  suit: "lantern", text: "Lantern cards +1 ATK" },
];

let uid = 0;
export function makeCard(templateId) {
  const t = CARD_POOL.find((c) => c.id === templateId);
  return { ...t, uid: ++uid, hpNow: t.hp };
}

export function buildDeck(rng) {
  const deck = [];
  for (const t of CARD_POOL) { deck.push(makeCard(t.id)); deck.push(makeCard(t.id)); }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Inline SVG suit marks: wave, flame, leaf and diamond read at thumbnail size.
export function suitMark(suit, size = 30) {
  const s = SUITS[suit];
  const paths = {
    wave: "M2 18 Q9 8 16 18 T30 18 L30 26 Q23 18 16 26 T2 26 Z",
    flame: "M16 2 Q24 12 22 20 Q20 28 16 30 Q12 28 10 20 Q8 12 16 2 Z",
    leaf: "M28 4 Q10 6 6 22 Q4 28 8 28 Q24 26 28 4 Z M8 26 Q16 16 24 8",
    diamond: "M16 2 L28 16 L16 30 L4 16 Z",
  };
  if (s.shape === "wave")
    return `<svg width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true"><path d="M2 11 Q9 3 16 11 T30 11 M2 22 Q9 14 16 22 T30 22" fill="none" stroke="${s.colour}" stroke-width="4.4" stroke-linecap="round"/></svg>`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true"><path d="${paths[s.shape]}" fill="${s.colour}" stroke="#fff8e6" stroke-width="1.6"/></svg>`;
}

// Painted-feel card art: layered hills, a moon and a bold creature silhouette per card.
export function cardArt(card) {
  const s = SUITS[card.suit];
  const silhouettes = {
    eel: "M8 62 Q30 30 52 58 Q72 84 96 48 L104 40 Q84 92 54 70 Q30 52 14 74 Z",
    turtle: "M18 66 Q20 38 56 36 Q92 38 94 66 L100 74 L12 74 Z M88 44 a9 9 0 1 1 0.1 0",
    sprite: "M56 18 a13 13 0 1 1 0.1 0 M38 44 Q56 32 74 44 L84 78 L64 64 L56 82 L46 64 L28 78 Z",
    ray: "M6 52 Q56 18 106 52 Q78 66 62 60 L56 84 L50 60 Q34 66 6 52 Z",
    crab: "M30 58 a26 18 0 1 0 52 0 a26 18 0 1 0 -52 0 M14 34 a12 10 0 1 0 0.1 0 M98 34 a12 10 0 1 0 0.1 0",
    moth: "M56 34 L56 80 M54 40 Q16 14 12 44 Q10 68 52 58 M58 40 Q96 14 100 44 Q102 68 60 58",
    golem: "M34 84 L38 40 L56 26 L74 40 L78 84 L64 84 L62 62 L50 62 L48 84 Z M46 46 h20 v8 h-20 Z",
    fox: "M20 74 Q26 44 52 40 L44 20 L62 34 L80 20 L76 42 Q96 52 92 74 L70 66 L40 66 Z",
    heron: "M30 82 L48 48 Q44 24 66 16 L92 24 L68 32 Q76 52 60 62 L52 82 Z",
    stag: "M24 78 Q30 48 62 44 L84 30 L78 14 L92 28 L104 16 L96 40 Q98 62 84 78 L72 78 L70 60 L42 60 L38 78 Z",
    wisp: "M56 14 Q78 38 72 60 Q66 82 56 86 Q46 82 40 60 Q34 38 56 14 Z",
    kite: "M56 10 L88 44 L56 88 L24 44 Z M56 10 L56 88 M24 44 L88 44",
    fish: "M12 52 Q44 24 78 44 L102 28 L96 52 L102 76 L78 60 Q44 80 12 52 Z M88 20 a7 7 0 1 1 0.1 0",
    keeper: "M56 16 a11 11 0 1 1 0.1 0 M40 86 L46 40 L66 40 L72 86 Z M78 34 h14 v22 h-14 Z",
    serpent: "M14 78 Q14 44 48 46 Q84 48 80 28 L98 20 L88 44 Q92 72 54 68 Q28 66 28 84 Z",
    owl: "M32 84 L36 34 L48 22 L56 32 L64 22 L76 34 L80 84 Z M44 48 a6 6 0 1 1 0.1 0 M68 48 a6 6 0 1 1 0.1 0",
  };
  return `<svg viewBox="0 0 112 92" class="art-svg" aria-hidden="true">
    <rect width="112" height="92" fill="${s.deep}"/>
    <circle cx="88" cy="18" r="11" fill="#ffe9a8"/>
    <path d="M0 70 Q28 52 56 68 T112 64 L112 92 L0 92 Z" fill="${s.colour}" opacity="0.55"/>
    <path d="M0 82 Q34 68 66 80 T112 78 L112 92 L0 92 Z" fill="#07182b" opacity="0.45"/>
    <path d="${silhouettes[card.art]}" fill="#fff3d6"/>
  </svg>`;
}
