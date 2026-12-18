# Tidebound Relic Duel

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/prabowo888888-cmyk/tidebound-relic-duel-v2/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/prabowo888888-cmyk/tidebound-relic-duel-v2/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

You keep the last lanterns on a flooded shore, and the Abyss Warden wants
them dark. This is a three-lane card duel where the Warden's hand lies face
up and its next play is announced before you commit a single card, so every
turn becomes a small argument with yourself: do you plug the lane it is
about to hit, race down a lane it has ignored, or hold two cards of one suit
together for the combo bonus? Ember, Tide, Gale and Lantern cards each carry
their own colour and shape, lanes reward their favoured suit, relics quietly
strengthen one suit all game, and keywords change the maths again — Guard
soaks a lane's damage, Pierce slips past it, Surge feeds on combos, and Mend
stitches your keeper back together. Win by snuffing the Warden's forty life
before the tide takes yours.

## Run

Open `game/index.html` in a desktop browser — it plays fully offline from
its own files, no build step and no network. Click a card in your hand, then
click a lane to play it; or use keys 1–7 to pick a card, Q / W / E to play
it into a lane, and Space to end the turn and watch the lanes clash.

To hand the game in the way the bounty expects, run the Node 22 program at
the repository root, which copies `game/` and `screenshots/` to the output
folder and writes the dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Built for the make.fun "Make the best card game" bounty. Referral code:
`mb5eswkm`.
