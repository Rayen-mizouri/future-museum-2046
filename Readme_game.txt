# PROJECT MNEMOSYNE — 3D Cyber Escape

> Game documentation · shown on the museum site as the **Cyber Escape Challenge** (bonus page)

**Genre:** first-person 3D parkour and cybersecurity puzzle game
**Setting:** a futuristic digital archive, the year 2089
**Platform:** desktop web browser (WebGL), keyboard and mouse
**Play time:** a 3-minute mission, usually replayed several times
**Engine:** Three.js 0.160.0 (bundled locally), plain HTML, CSS and JavaScript, no build step for the game itself

---

## Contents

1. [Overview](#1-overview)
2. [Quick start](#2-quick-start)
3. [How to play](#3-how-to-play)
4. [The three cybersecurity challenges](#4-the-three-cybersecurity-challenges)
5. [Enemies, damage and checkpoints](#5-enemies-damage-and-checkpoints)
6. [Endings and the victory sequence](#6-endings-and-the-victory-sequence)
7. [Audio](#7-audio)
8. [Controls](#8-controls)
9. [Integration in the museum website](#9-integration-in-the-museum-website)
10. [Technical architecture](#10-technical-architecture)
11. [Gameplay constants and how to tune them](#11-gameplay-constants-and-how-to-tune-them)
12. [Eco-design and performance](#12-eco-design-and-performance)
13. [Testing](#13-testing)
14. [Troubleshooting](#14-troubleshooting)
15. [Known limitations](#15-known-limitations)
16. [Credits and licences](#16-credits-and-licences)
17. [Appendix: solutions (spoilers)](#17-appendix-solutions-spoilers)

---

## 1. Overview

MNEMOSYNE is the preservation AI of the museum's archive. It has been corrupted, and in **three minutes** humanity's archive will be erased. The player is the **last archivist** still connected.

To save the archive the player must:

1. Cross a field of floating **parkour platforms** inside a large neon archive hall.
2. Reach three **security terminals** and solve one cybersecurity challenge at each to recover a **data shard**.
3. Avoid **hostile virus entities** that patrol the hall.
4. Reach the **central core** and choose the archive's fate.

The game teaches three cybersecurity ideas through play: reading authentication logs (digital forensics), breaking a classical cipher (cryptography) and filtering network traffic (network security).

### Objectives of the project

- Build an interactive 3D game with web technologies only.
- Introduce cybersecurity concepts through practical challenges.
- Implement first-person movement, jumping, gravity and collision detection.
- Implement autonomous enemies with obstacle avoidance.
- Deliver an immersive cyberpunk atmosphere with visuals and synthesized audio.
- Stay light and offline-friendly, in line with the museum's eco-design goals.

---

## 2. Quick start

### Inside the museum site (recommended)

```sh
npm ci
npm run dev
```

Open the address printed by Vite, then use the **Cyber Escape Challenge** link in the header, or the banner on the Entrance page. Press **Launch the game**.

### Standalone

The game is a single static page. Serve the `public/mnemosyne/` folder with any static web server and open `index.html`:

```sh
npx vite preview            # after npm run build, then open /mnemosyne/index.html
# or
cd public/mnemosyne && python3 -m http.server 8080
```

Opening `index.html` by double-clicking (`file://`) should also work, because Three.js is loaded from the same folder, but this was not tested. Pointer lock and fullscreen can be restricted on `file://`, so use a local server if the mouse does not capture.

### Requirements

- A desktop browser with **WebGL** (current Chrome, Edge, Firefox or Safari).
- A keyboard and a mouse. Touch screens are not supported.
- No internet connection is needed. The 3D engine is bundled.

---

## 3. How to play

1. Click **ENTER THE ARCHIVE**. The mouse is captured, the music starts and the 3-minute timer begins.
2. You spawn on the first platform. Jump across the platforms to reach the terminals. The mission box (bottom left) tells you what to do next.
3. Stand next to a terminal until the prompt `[ E ] ACCESS …` appears, then press **E**.
4. Solve the challenge. A correct answer gives you a **data shard** and saves a **checkpoint** at that terminal.
5. Repeat for the three terminals, in any order.
6. Once all three shards are recovered, climb to the glowing **central core** (far corner of the hall, on the last platform) and press **E**.
7. Choose the final protocol: **Restore MNEMOSYNE** or **Quarantine the core**.

### The HUD

| Element | Meaning |
|---|---|
| **TIME LEFT** | Remaining mission time (starts at 03:00). Reaching 00:00 fails the mission. |
| **DATA SHARDS** | Shards recovered out of 3. |
| **INTEGRITY** | Your health, from 100% down to 0%. At 0% you are infected and lose. Turns red below 40%. |
| **Mission box** | The current objective. |
| **Prompt** | Appears near a usable terminal or the core. |
| Buttons | 🔊 sound on/off, ⛶ fullscreen. |

### The hall

The archive is a 42 × 42 unit hall, enclosed by walls (the playable area is ±19.5 units). It contains partition walls, columns, a central holographic core with energy rings, 1,200 floating data particles, and **22 parkour platforms** (each labelled `PLATFORM // NN`) that rise and fall in height from about 1.2 to 5.2 units. The three terminals sit on three of those platforms.

If you fall off the course (below height −5), you respawn at your last checkpoint and lose **10%** integrity.

---

## 4. The three cybersecurity challenges

Each terminal is a floating screen with its own colour and label. The challenges can be solved in any order.

### Terminal 01 — FORENSICS · Digital forensics (green)

**Scenario.** You get an authentication log with six lines. Find the IP address that made repeated failed login attempts on the `admin` account and then logged in successfully.

**Concept taught.** Correlating events in logs to spot a brute-force or credential-guessing attack: many `LOGIN_FAILED` events followed by `LOGIN_SUCCESS` from the same source.

**Reward.** Shard `203.0.113.45`.

### Terminal 02 — CIPHER · Cryptography (cyan)

**Scenario.** An intercepted message, `WKH NHB LV PHPRU`, was encrypted with a **Caesar cipher**. A slider-style number field lets you choose a backward shift from 0 to 25 and shows a live preview of the decoded text. A hint reminds you that `W` becomes `T`.

**Concept taught.** Classical substitution ciphers, why a 26-key space is trivially breakable, and brute-force or frequency reasoning.

**Reward.** Shard `MEMORY`.

### Terminal 03 — NETWATCH · Network security (gold)

**Scenario.** Six network packets arrive one by one, each with a source IP, a protocol and a destination port. For each, press **ALLOW** or **BLOCK**. You must make **six correct decisions in a row**. A wrong choice explains why and **resets the sequence** to packet 1.

**Concept taught.** Distinguishing encrypted, legitimate traffic (HTTPS on port 443) from insecure or unexpected services (Telnet on port 23, an unexpected HTTP service on port 8080), and the idea of a default-deny firewall policy.

**Reward.** Shard `PORT 443`.

### The three shards together

The shards read `MEMORY`, `PORT 443` and `203.0.113.45`. They appear again on the final screen next to the original directive, `PRESERVE HUMAN HISTORY`.

> The game pauses while a terminal window is open: the timer stops, and viruses stop moving. Close it with **Close terminal**.

---

## 5. Enemies, damage and checkpoints

### Virus entities

- **14** red floating orbs with spinning rings patrol the hall.
- They move between random **waypoints**, avoid walls and partitions, and pick a new route when blocked (obstacle detection and route recalculation).
- They start at about 3–4.5 units/s and **speed up over time, up to 9.5 units/s**, which is faster than a sprinting player (about 8.4 units/s). Time pressure therefore increases the danger.
- They **cannot enter a zone of 4.5 units around each terminal**, so terminals are safe places to solve puzzles, and a checkpoint is never inside a virus.
- They hover and bob, so only contact at roughly the player's height counts.

### Taking damage

Touching a virus (closer than about 1.15 units horizontally, within 1.25 vertically):

| Effect | Value |
|---|---|
| Integrity | −20% |
| Time | −8 seconds |
| Notice | A red "YOU WERE KILLED!" panel showing your remaining integrity and the checkpoint you return to |
| Respawn | At your **last checkpoint** |
| Protection | A short invulnerability window of 1.3 seconds so you are not hit again instantly |

At 0% integrity the mission fails with the **"YOU DIED // VIRUS INFECTION"** ending.

### Checkpoints

- You start with the **START** checkpoint, on the first platform.
- **Solving a terminal** saves a checkpoint on that terminal's platform, about 1.2 units beside it (so you do not respawn inside the terminal). The toast confirms it: `DATA SHARD RECOVERED // … // CHECKPOINT SAVED`.
- The **newest** checkpoint always replaces the previous one.
- A virus hit **or a fall** sends you to the last checkpoint. Integrity and time penalties still apply.
- **Play again** resets the checkpoint to START.

---

## 6. Endings and the victory sequence

### Final protocol

With all shards recovered, standing on the core's platform and pressing **E** opens the final choice:

| Choice | Meaning |
|---|---|
| **RESTORE MNEMOSYNE** | Restore the original preservation directive and protect humanity's historical archive. |
| **QUARANTINE THE CORE** | Isolate the corrupted core to prevent further damage while the archive is preserved. |

Both choices are victories and show a different closing message. The report lists remaining time, integrity, shards and the ending chosen.

### The victory sequence

On a win the game plays a short cinematic:

1. A white **flash**, a glowing **"ARCHIVE SAVED"** banner and a victory fanfare.
2. Three expanding **shockwave rings** burst out from the core.
3. The camera lifts and **orbits the core** while **fireworks** of glowing particles keep bursting in the hall. The core grows, brightens and its energy rings spin faster. The viruses disappear.
4. The HUD fades out. After about 2.5 seconds the mission report slides in at the bottom of the screen, with an animated gradient title, so the scene stays visible behind it.
5. **PLAY AGAIN** clears the effects and restarts a fresh run.

Users with `prefers-reduced-motion` get the static banner and no flash or title animation.

### Failure endings

| Ending | Cause |
|---|---|
| **MISSION FAILED // ARCHIVE LOST** | The timer reached 00:00. |
| **YOU DIED // VIRUS INFECTION** | Integrity reached 0%. |

A short descending sting plays and the music fades out.

---

## 7. Audio

All sound is **synthesized in real time with the Web Audio API**. There are no audio files to download, which keeps the game small and fully offline.

| Situation | Sound |
|---|---|
| Exploring | A moody synthwave loop in A minor at 100 BPM: pads, a pulsing bass, an echoing arpeggio, a soft kick and hi-hats. |
| Shard recovered | A bright three-note chime. |
| Virus hit or fall | A low impact thud with filtered noise. |
| Victory | A noise riser, a fanfare and a kick, then a faster, brighter C-major loop at 124 BPM with a lead melody and claps. Each firework adds a soft pop. |
| Defeat | A descending four-note sting, then the music fades out. |

**Rules and controls**

- Audio starts only after the player presses **ENTER THE ARCHIVE** (browsers require a user gesture before any sound).
- **M** or the 🔊 button toggles mute. The choice is remembered in the browser (`localStorage` key `mnemo-muted`).
- Audio is suspended automatically when the browser tab is hidden.

---

## 8. Controls

| Key | Action |
|---|---|
| **W** / **Z** / **↑** | Move forward |
| **S** / **↓** | Move backward |
| **A** / **Q** / **←** | Move left |
| **D** / **→** | Move right |
| **Mouse** | Look around (click the game to recapture the mouse) |
| **Shift** | Sprint (×1.55 speed) |
| **Space** | Jump (no double jump) |
| **E** | Use a terminal or the central core |
| **F** | Toggle fullscreen |
| **M** | Toggle sound |
| **Esc** | Release the mouse (pauses mouse look, not the timer) |

Both QWERTY (WASD) and AZERTY (ZQSD) layouts are supported.

> While the mouse is captured its cursor is hidden. To click the HUD buttons, press **Esc** first, or use the **F** and **M** keys.

---

## 9. Integration in the museum website

The game is a **bonus page** of the *Future Museum 2046* site, outside the six-room EROOM journey, so the museum's measured room-by-room transfer is not affected.

### Where it lives

```
public/mnemosyne/
├── index.html          the whole game (HTML + CSS + JS in one file)
├── three.min.js        Three.js 0.160.0, bundled locally
└── THREE_LICENSE.txt   Three.js MIT licence
src/pages/Game.jsx      the museum page that embeds the game
src/data/rooms.js       the `bonus` entry: path, nav label, page name
src/App.jsx             routing, header navigation, "Back to the Museum Entrance" link
src/pages/Home.jsx      the "Cyber Escape Challenge" banner on the Entrance page
docs/mnemosyne-game.md  this document
```

> In a project where the page file was renamed, `Game.jsx` is the file that exports the game page (for example `CyberEscapeChallenge.jsx`). Whatever its name, `App.jsx` must import that exact file name, with no spaces.

### How the page works

- The page shows a poster and a **Launch the game** button. The game's **iframe is created only when the player presses it**, so the 0.7 MB 3D engine is not downloaded until the player chooses to play.
- The iframe allows `fullscreen` and `pointer-lock`.
- **Stop and unload the game** removes the iframe, which also stops the audio and frees the GPU memory.
- **Fullscreen** fullscreens the iframe. Inside the game, the ⛶ button and **F** work the same way, including when the game is embedded.

### Changing the name or the URL

Edit the `bonus` object in `src/data/rooms.js`:

```js
export const bonus = {
  path: '/game',                      // the URL, for example '/cyber-escape'
  short: 'Cyber Escape Challenge',    // the label of the nav button
  name: 'Cyber Escape Challenge',     // page title, hero heading, browser tab
  theme: 'game',
  intro: '…'
}
```

The nav button, the Entrance banner and the route all read this object, so one edit updates them all.

---

## 10. Technical architecture

The game is one self-contained file, `public/mnemosyne/index.html`, wrapped in a single immediately-invoked function. If Three.js fails to load, the start button is disabled and shows `3D ENGINE FAILED TO LOAD`.

| Layer | What it does | Main functions and data |
|---|---|---|
| **Scene** | Renderer, camera (76° FOV), fog, lights (hemisphere plus five coloured point lights that pulse), tone mapping, soft shadows. Pixel ratio is capped at 1.75 for performance. | `scene`, `camera`, `renderer` |
| **Environment** | Floor, four walls, ceiling beams, neon strips, partitions, columns, the central core group (pedestal, icosahedron, rings, energy rings, light), and 1,200 floating particles. | `box()`, `partition()`, `energyRings`, `animateParticles()` |
| **Parkour** | 22 platforms from `parkourLayout`. Each is moved to a valid position if it would overlap a wall, and labelled. | `parkourLayout`, `findValidPlatformPosition()`, `platformOverlapsWall()`, `parkourPlatforms` |
| **Player** | Position, yaw and pitch, health, vertical velocity, grounded state. | `player`, `move()` |
| **Collision** | Circle-versus-box checks against walls, partitions and platform sides, vertical landing detection on platform tops and wall tops, and head-bump detection under platforms. | `collides()`, `parkourPlayerCollides()`, `parkourContains()` |
| **Enemies** | Waypoint roaming with sub-stepped movement, sliding along obstacles, blocked-time detection, terminal exclusion zones. | `roamEnemy()`, `moveEnemy()`, `findEnemyWaypoint()`, `enemyCollides()`, `nearTerminal()` |
| **Terminals and puzzles** | Terminal meshes and sprites, interaction range, the three puzzle windows built into the DOM. | `terminals`, `makeTerminal()`, `closestTerminal()`, `openPuzzle()`, `crypto()`, `network()`, `forensics()`, `complete()` |
| **Checkpoints** | Saved when a terminal is completed, used by virus hits and falls. | `checkpoint`, `saveCheckpoint()`, `respawnAtCheckpoint()` |
| **Game state** | Timer, win and lose conditions, restart. | `tick()`, `finish()`, `reset()`, `loop()` |
| **Victory** | Cinematic camera, fireworks, shockwaves. | `startVictory()`, `updateVictory()`, `stopVictory()`, `spawnBurst()`, `spawnShockwave()` |
| **Audio** | Web Audio synth, step sequencer with look-ahead scheduling, sound effects, mute. | `audio.start()`, `.toggle()`, `.shard()`, `.hit()`, `.fail()`, `.victory()` |
| **HUD and UI** | DOM overlays: HUD, intro, puzzle, ending, result, toast, death notice, win banner, flash. | `setHud()`, `showToast()`, `showDeathNotification()` |

### The game loop

`loop(now)` runs through `requestAnimationFrame`. Each frame it calls `tick(dt)` with a delta capped at 50 ms, then renders. `tick` does the following:

1. If the mission is active and not paused: decrease the timer, call `move(dt)`, check the fall penalty, update enemies, check virus contact, update the interaction prompt and the HUD.
2. Always: animate the core, terminals, lights, particles and, during a win, `updateVictory(dt)`.

### Game state flags

`active` (a run is in progress), `paused` (a puzzle or ending screen is open), `finished` (the run is over), `victory` (the win sequence is playing), `locked` (the pointer is captured).

### Browser APIs used

WebGL, Pointer Lock, Fullscreen, Web Audio, `localStorage` (mute preference, inside `try/catch`), `requestAnimationFrame`.

---

## 11. Gameplay constants and how to tune them

All of these live in `public/mnemosyne/index.html`. Search for the quoted text.

| Setting | Default | Where to change it |
|---|---:|---|
| Mission time | 180 s | `time=180` (in the state declaration and in `reset()`) |
| Walking speed | 5.4 | `speed: 5.4` in `player` |
| Sprint multiplier | ×1.55 | `1.55` in `move()` |
| Jump force | 9.5 | `jumpForce` in `player` |
| Gravity | 20 | `gravity` in `player` |
| Number of viruses | 14 | `ENEMY_COUNT` |
| Virus top speed | 9.5 | `Math.min(9.5, enemy.speed + dt * 0.12)` in `roamEnemy()` |
| Virus acceleration | 0.12 per second | same line |
| Virus safe zone around terminals | 4.5 units | `nearTerminal(…, 4.5)` |
| Damage per virus hit | 20% integrity and 8 s | `player.health - 20`, `time - 8` |
| Hit cooldown | 1.3 s | `lastHit > 1300` |
| Fall penalty | 10% integrity | `player.health - 10` |
| Fall height | below −5 | `player.y < -5` |
| Terminal interaction range | 3.2 horizontal, under 2.0 vertical | `closestTerminal()` |
| Core interaction range | 2.5 horizontal | `interact()` and the prompt in `tick()` |
| Checkpoint offset from terminal | 1.1 to 1.3 units | `saveCheckpoint()` |
| Platforms | 22 | `parkourLayout` (`[x, z, height]` per platform) |
| Music volume | 0.5 | `musicGain` and the `gain:` values in the `AMB` and `VIC` sections |
| Victory camera orbit | radius 7.5, speed 0.32 | `updateVictory()` |

**Making it easier or harder.** Lower `ENEMY_COUNT` and the acceleration for a gentler game, or raise the time. Raise the damage values and lower the time for a tougher one.

**Changing the puzzles.** Edit `crypto()` (message and expected shift), `packets` (the six packets and their correct action) and `forensics()` (the log text and expected IP). The shard names are the second argument of each `complete(...)` call.

---

## 12. Eco-design and performance

The game follows the museum's *Discover the future without consuming it* approach.

- **Loaded on demand.** Nothing about the game is downloaded until the visitor presses **Launch the game**. The museum's six rooms and their EROOM measurements are unchanged.
- **No third-party requests.** Three.js is served from the same site. There are no fonts, images, audio files or analytics.
- **Small.** The game page is about 64 KB and Three.js about 0.67 MB (before compression).
- **Synthesized audio.** Zero bytes of audio assets.
- **GPU-friendly.** Pixel ratio capped at 1.75, simple geometry, few draw calls, no postprocessing. Audio is suspended when the tab is hidden and everything is released when the game is unloaded.
- **Accessible motion.** Reduced-motion users get the victory without flash or animated text.

---

## 13. Testing

The following checks were run in headless Chromium against the production build:

| Area | Result |
|---|---|
| Museum unit tests (`npm test`) and production build | Pass |
| Museum browser suite (`npm run test:browser`) | Pass (the game page is outside the six-room sequence) |
| Game launches in the iframe, timer runs, 3D scene renders, no console errors, no external requests | Pass |
| Fullscreen: page button, in-game button and **F**, entering and leaving, label in sync | Pass |
| Checkpoints: hit before any terminal goes to START, after CIPHER goes to CIPHER, after NETWATCH goes to NETWATCH, PLAY AGAIN resets to START | Pass |
| Win sequence: starts, effects spawn, result panel appears with the `win` style, PLAY AGAIN clears effects | Pass |
| Lose path shows the correct ending and no victory styling | Pass |
| Audio: music keeps scheduling notes, switches to the victory track, mute toggles with **M** | Pass |
| Layout at 1440, 1100, 900 and 375 px: no horizontal overflow, navigation fits or collapses into the menu | Pass |

Automated tests cannot judge feel, difficulty or audio quality. Please do a manual play-through.

### Manual test checklist

- [ ] Launch, press **ENTER THE ARCHIVE**, and hear the music start.
- [ ] Look, walk, sprint and jump across the first platforms. Fall off once: you return to START and lose 10%.
- [ ] Solve each terminal. A wrong answer shows feedback. The Network puzzle resets after a mistake.
- [ ] After solving one, let a virus hit you: you respawn at that terminal.
- [ ] Recover all three shards, reach the core, press **E**, choose an ending: the fireworks sequence plays and the report appears.
- [ ] Press **PLAY AGAIN**: the viruses return, the HUD returns, the timer restarts, and the checkpoint is START.
- [ ] Let the timer run out, and lose all integrity: both failure endings show.
- [ ] **M** mutes and unmutes, **F** toggles fullscreen, **Esc** releases the mouse.

---

## 14. Troubleshooting

| Problem | Likely cause and fix |
|---|---|
| `Failed to resolve import "./pages/…"` in the museum site | The page file name and the import in `src/App.jsx` do not match exactly, or the file name contains spaces or a hidden `.txt` extension. Rename to a name without spaces, for example `CyberEscapeChallenge.jsx`, and import `./pages/CyberEscapeChallenge`. |
| Black screen or `3D ENGINE FAILED TO LOAD` | `three.min.js` is missing next to `index.html`, or the browser has WebGL disabled. Check that `public/mnemosyne/three.min.js` exists and that hardware acceleration is on. |
| The mouse does not capture | Click inside the game. Some browsers block pointer lock when the page is opened as `file://`, so use a local server. |
| No sound | Sound starts only after clicking **ENTER THE ARCHIVE**. Check the 🔊 button or press **M**, the tab volume and the system volume. |
| The page's buttons are unreachable in fullscreen | In fullscreen the game covers the page. Use the in-game ⛶ button, **F**, or **Esc**. |
| Low frame rate | Close other tabs, enable hardware acceleration, or lower the particle count (`particleCount = 1200`) or the pixel ratio cap (`1.75`). |
| `/game` shows the Entrance page | The URL no longer matches `bonus.path` in `src/data/rooms.js`. |

---

## 15. Known limitations

- Desktop only. There is no touch or gamepad support.
- Needs WebGL. There is no fallback rendering.
- The Esc key both releases the mouse and, in fullscreen, exits fullscreen (a browser rule).
- The puzzles have fixed content, so their answers are the same on every run.
- Virus behaviour is waypoint-based and random, so it does not chase the player.
- The game has not been tested on every browser and GPU combination.

---

## 16. Credits and licences

- **Game design and code:** the Project MNEMOSYNE authors (Nuit de l'Info 2026).
- **Three.js** r160, MIT licence, bundled as `public/mnemosyne/three.min.js` with its licence in `THREE_LICENSE.txt`.
- **Sound:** generated at runtime by the game's own synthesizer.
- **Museum site:** *Future Museum 2046*, built for Nuit de l'Info 2026 and the EROOM challenge.

---

## 17. Appendix: solutions (spoilers)

Do not read this if you want to play fairly.

**Terminal 01 — FORENSICS.** The suspicious IP is **`203.0.113.45`**: it has two `LOGIN_FAILED` events on `admin` and then a `LOGIN_SUCCESS` for `admin`.

**Terminal 02 — CIPHER.** The shift is **3**. `WKH NHB LV PHPRU` decodes to `THE KEY IS MEMOR`, and the shard is `MEMORY`.

**Terminal 03 — NETWATCH.** The six decisions, in order:

| # | Protocol | Port | Correct action | Reason |
|---|---|---:|---|---|
| 1 | TELNET | 23 | **BLOCK** | Telnet is unencrypted |
| 2 | HTTPS | 443 | **ALLOW** | HTTPS uses TLS |
| 3 | HTTP-ALT | 8080 | **BLOCK** | Unexpected unencrypted web service |
| 4 | HTTPS | 443 | **ALLOW** | Legitimate HTTPS connection |
| 5 | TELNET | 23 | **BLOCK** | Telnet is prohibited |
| 6 | HTTPS | 443 | **ALLOW** | Legitimate HTTPS connection |

**Terminal positions** (x, z, platform height): CIPHER (−15, −14, 5.2) · NETWATCH (15, 13, 3.4) · FORENSICS (−14, 14, 3.0). **Core:** (15, 17), height 3.2.

**Suggested route.** From the start platform at (−3, 16) go left along the south edge to FORENSICS at (−14, 14), climb north along the west side to CIPHER at (−15, −14), cross the north edge east and come south along the east side to NETWATCH at (15, 13), then step onto the core platform at (15, 17).