# orchid-house-escape

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/zicodrovic-sketch/orchid-house-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/zicodrovic-sketch/orchid-house-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**THE ORCHID HOUSE — 3 Locks, 1 Watering Chart, Out Before Dawn.** You wake
at midnight in a moonlit Victorian glasshouse, rain on the glass, amber lamps
humming, orchids on every bench — and the heavy door chained, keypadded, and
dial-locked. Everything you need is in this one room: a watering chart in
plain sight whose starred orchids hide the dial-safe code in their droplets,
a brass key for the potting drawer, a UV torch that makes three orchid
leaves glow with the keypad code, a seed-packet rhyme, a small key under the
terracotta pot for the chain padlock, and a cat who is not helping.

A complete escape-room game in plain HTML5 canvas (1280×720, drawn entirely
with code — no image assets): hover labels on every hotspot, an inventory
bar, objective line, timer, progressive hints, wrong-code shakes and buzzes,
synthesized WebAudio (rain on glass, dial ticks, keypad beeps, unlock
clunks, dawn chime), and a graded dawn ending, S to D.

Controls: mouse click to explore · click an inventory item to select it,
then click where to use it · digits type on the keypad · ←→↑↓ work the dial
safe · Esc closes panels · H hint · M mute.

## Run it

```sh
python3 -m http.server -d game 8080
# then open http://localhost:8080 in desktop Chrome
```

Hand-in program (Node 22): `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library.

Entered in the make.fun bounty
[Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
