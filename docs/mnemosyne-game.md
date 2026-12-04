# PROJECT MNEMOSYNE — 3D Cyber Escape

## 1. Project Overview

**PROJECT MNEMOSYNE — 3D Cyber Escape** is a browser-based 3D cybersecurity adventure game set in a futuristic digital archive in the year 2089.

The archive's preservation AI, MNEMOSYNE, has been corrupted. The player takes the role of the last archivist, who must recover three data shards, overcome cybersecurity challenges, avoid hostile digital entities, and reach the central core before the archive is permanently erased.

The project combines 3D exploration, parkour mechanics, cybersecurity awareness, problem-solving, and interactive gameplay.

## 2. Project Objectives

The main objectives are:

- Develop an interactive 3D game using web technologies.
- Introduce cybersecurity concepts through practical challenges.
- Implement realistic player movement and collision detection.
- Create AI-controlled hostile entities with autonomous movement.
- Design an immersive cyberpunk environment.
- Encourage logical thinking and cybersecurity awareness.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Game structure and interface |
| CSS3 | Styling, HUD, animations, and visual effects |
| JavaScript | Game logic and interactions |
| Three.js | 3D rendering and scene management |
| WebGL | Hardware-accelerated 3D graphics |

**External dependency:**
- Three.js v0.160.0, loaded through jsDelivr CDN.

## 4. Game Environment

The game takes place inside a futuristic digital archive.

The environment includes:

- A large 3D archive hall.
- Cyberpunk-inspired walls and lighting.
- Interactive security terminals.
- A central holographic core.
- Elevated parkour platforms.
- Floating digital particles.
- Hostile virus entities.
- Environmental collision boundaries.

The visual environment uses neon lighting, purple and cyan materials, holographic elements, and animated energy rings.

## 5. Gameplay and Mission

The player has three minutes to complete the mission.

The main objectives are:

1. Explore the archive.
2. Locate the three security terminals.
3. Solve their cybersecurity challenges.
4. Recover all three data shards.
5. Navigate the parkour platforms.
6. Reach the central core.
7. Choose the final protocol.

### Cybersecurity Challenges

**Terminal 01 — Digital Forensics**

The player analyzes authentication logs to identify a suspicious IP address associated with repeated failed administrator login attempts followed by a successful login.

**Terminal 02 — Cryptography**

The player decrypts an intercepted message using the Caesar cipher and determines the correct backward shift.

**Terminal 03 — Network Security**

The player analyzes six network packets and decides whether to allow or block each connection based on its protocol and destination port.

The objective is to identify insecure services and distinguish them from legitimate HTTPS traffic.

## 6. Enemy System

The archive contains hostile floating virus entities.

Their behavior includes:

- Autonomous waypoint-based movement.
- Random destination selection.
- Collision avoidance.
- Obstacle detection.
- Dynamic movement speed.
- Route recalculation when blocked.
- Player detection and attack mechanics.

Contact with a hostile entity reduces the player's integrity and remaining time.

If the player's integrity reaches zero, the mission fails.

## 7. Player Mechanics

The game implements:

- First-person camera movement.
- Mouse-based camera rotation.
- WASD and ZQSD movement.
- Sprinting.
- Jumping and gravity.
- Platform landing detection.
- Wall and platform collision detection.
- Terminal interaction.
- Player health and respawning.

The parkour system includes platform boundaries, vertical collision detection, landing mechanics, and fall detection.

## 8. Game Interface

The HUD displays:

- Remaining time.
- Number of recovered data shards.
- Player integrity.
- Current mission objective.
- Contextual interaction prompts.
- Keyboard and mouse controls.

The game also includes interactive terminal windows, notifications, a victory screen, and a mission report.

## 9. Final Protocol

After recovering all three data shards and reaching the central core, the player must choose between two possible endings:

**Restore MNEMOSYNE:** Restore the original preservation directive and protect humanity's historical archive.

**Quarantine the Core:** Isolate the corrupted core to prevent further damage while preserving the archive.

## 10. Installation and Execution

### Requirements

- A modern web browser.
- An internet connection to load Three.js from the CDN.
- A desktop computer recommended for the full gameplay experience.

### Running the Project

1. Save the source code as `index.html`.
2. Open the file using a modern browser.
3. Wait for the 3D environment to load.
4. Click **ENTER THE ARCHIVE**.
5. Start exploring and complete the mission.

Alternatively, use Visual Studio Code with the Live Server extension.

## 11. Controls

| Key | Action |
|---|---|
| W / Z | Move forward |
| S | Move backward |
| A / Q | Move left |
| D | Move right |
| Mouse | Look around |
| SHIFT | Sprint |
| SPACE | Jump |
| E | Interact with terminals and core |
| ESC | Release mouse pointer |

## 12. Project Architecture

The application is organized into several logical components:

- **Scene Management:** Initializes the Three.js scene, camera, renderer, lighting, and environment.
- **Environment Construction:** Creates the archive, walls, partitions, columns, terminals, and central core.
- **Parkour System:** Generates platforms and handles player collision and landing detection.
- **Enemy System:** Creates hostile entities and manages autonomous movement and collisions.
- **Player Controller:** Handles movement, jumping, gravity, camera rotation, and player integrity.
- **Interaction System:** Manages terminal access and core interaction.
- **Cybersecurity Challenges:** Implements cryptography, network security, and digital forensics puzzles.
- **Game State Management:** Handles the timer, mission progression, victory, failure, and restart.
- **HUD and Interface:** Displays player statistics, objectives, prompts, and notifications.

## 13. Conclusion

PROJECT MNEMOSYNE demonstrates how cybersecurity concepts can be integrated into an interactive 3D gaming experience.

By combining cryptography, digital forensics, network security, 3D physics, autonomous enemies, and parkour mechanics, the project transforms cybersecurity learning into an immersive adventure.

The ultimate mission is to preserve humanity's digital memory and prevent the destruction of the archive.
