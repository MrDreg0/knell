# KNELL · The Ninth Toll

**An Astra-based game** — a 3D dark-fantasy idle action RPG built with GPT-6.3 Astra Persistent in Codex.

[Play KNELL 1.1.0](https://knell.shumikhin-aa.chatgpt.site/) · English / Русский

Nine tolls drowned the city. On the tenth, someone answered.

Let your knight fight automatically through a drowned abbey, or take over at the critical moment and parry, dodge or heal. Discover relics, choose an oath and unlock new stories, companions and arenas. The 1.1 update adds a third ending and new post-clear journeys, and preserves compatible local saves.

## Run locally

Requires Node.js 22+ and npm. The compiled HTML is self-contained, including the original soundtrack, font assets and procedural 3D scenes.

```sh
npm ci
npm run build
npm run check
npm run play
```

Open <http://127.0.0.1:4189/> or open `release/index.html` directly in a WebGL 2 browser. No account or server is required to play the built file.

- Space: parry · Shift: dodge · F: heal · A: auto-play
- X: time scale · M: sound · Esc: pause · 1–3: select a relic
- Touch controls are also supported.

## Architecture

- `src/game.js`: deterministic combat simulation and progression.
- `src/stage.js`, `src/figures/`, `src/abbey/`: procedural 3D models, environments and animation using Three.js.
- `src/memories.js`, `src/lights.js`: branching post-clear stories and the city windows.
- `src/save.js`: versioned local saves and offline progress.
- `src/sound.js` and `audio/`: original soundtrack and synthesized effects.
- `tests/` and `tools/`: reproducible tests and build tools.

The game's original code and assets were created for KNELL with Astra; the soundtrack was created with Sound. See [credits](docs/CREDITS.md) for third-party attributions. This repository contains the standalone release sources, not private development conversations or the working environment.


## License

The original game source, documentation and original game assets in this repository are offered under the [MIT License](LICENSE). Third-party dependencies retain their own licenses; see [credits](docs/CREDITS.md).
