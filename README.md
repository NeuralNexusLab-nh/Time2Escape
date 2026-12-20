# Time2Escape

![an original shopping mall with short intersecting aisles](cover.png)

A first-person chase through three floors of an original shopping mall with short intersecting aisles. Survive until the clock reaches zero, or play as a hunter. All other characters run locally. No sign-in, server database or CDN is required.

## Play

Open index.html on a desktop with WebGL, or run `node serve.cjs` and visit http://127.0.0.1:8080/. For phones and tablets, serve this directory on a static HTTPS host. Use landscape orientation. The service worker caches the game after the first successful online visit.

| Mode | Runners | Hunters |
| --- | ---: | ---: |
| SOLO | 1 | 2 |
| SQUAD | 4 | 4 |
| GROUP | 20 | 5 |
| CUSTOM | 1–50 | 1–15 |
| EXPLORE | 1 | 0 |
| HUNTER | 20 | 5 including you |

WASD moves, Shift speeds up, Ctrl crouches, Z/X lean, R looks back, F interacts, E rolls a ball, M enlarges the map, Tab lists participants and Esc pauses. Click the game to capture the mouse. Arrow keys also turn the camera. On touchscreens, drag the left stick, swipe the scene to look and use the buttons on the right.

黃色方塊是補給箱，青色是雙向靜止手扶梯，紫色是電梯。按 F 呼叫電梯，抵達後再按 F 選樓層。獵人聽得見電梯、碰撞和喘氣。把球滾向另一條路，吸引看見球或十公尺內的獵人。金牌自動抵銷一次捕獲。

金色はアイテム箱、水色は階段、紫はエレベーター。Fで呼び、到着後にもう一度Fで階を選択。ハンターは階段のみ利用できます。最後の90秒はハンターの体力が無限です。

Settings and presets use localStorage for the current origin. CUSTOM accepts a T2E-1 code or JSON. Use a nonzero seed for a repeatable layout. Replay is a short in-memory position history, not video. Voices use the device speech engine.

## Development

Run `node test.cjs` with Node 22+ to check rules, navigation, translations, configuration and Three.js scene construction. Tests stub the DOM, sound and WebGL renderer. They do not measure frame rate or replace testing on real devices.

The character rigs and mall geometry are procedural. Stairs are continuous ramps with visible steps. Lifts use timed floor selection. This build has no network multiplayer.

Original work © 2026 NeuralNexusLab. All Rights Reserved. Three.js r160 is included under the MIT license in THREE-LICENSE.txt.

The three floors adapt the real retail categories. Corridors and obstacles are designed for gameplay. Unofficial, unaffiliated project. Default runner/hunter speeds in m/s are 7/5 (Easy), 5/6 (Normal), 4/7 (Hard). Use E to roll. Mouse clicks only capture the pointer during keyboard play.

Stamina recovers immediately at one second of stamina every 0.3 seconds when walking or resting at the default recovery setting.
