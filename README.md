# AFTERFALL

A mobile-first 2D top-down survival game built with HTML5 Canvas, JavaScript, and Capacitor.

## Current milestone

**Prototype 0.1 — Playable World**

- Procedurally drawn pixel-style terrain (temporary primitive visuals; no external art assets).
- Player movement with touch D-pad and keyboard.
- Camera follows the player.
- Responsive canvas rendering with capped device pixel ratio.
- Basic Android APK build workflow through GitHub Actions.

> Art assets are intentionally not included. The project owner will create and add the final sprites, tilesets, UI art, and audio later.

## Run locally on Android with Termux

Install Python, then from the repository root run:

```sh
python -m http.server 8080 --directory www
```

Open `http://127.0.0.1:8080` in your Android browser.

## Build an Android debug APK

1. Open the **Actions** tab in this repository.
2. Run **Build Android APK** (or push to `main`).
3. Wait for the workflow to complete.
4. Download the `AFTERFALL-debug-apk` artifact from the workflow run.
5. Extract the ZIP and install `app-debug.apk` on your Android device.

The workflow generates the native Android wrapper using Capacitor and builds a debug APK on GitHub-hosted runners. No PC is required locally.

## Tech stack

- HTML5 Canvas
- Vanilla JavaScript (ES modules not required)
- CSS
- Capacitor 7
- GitHub Actions

## Planned systems

Collision, gathering, inventory, crafting, survival stats, day/night, enemies, world persistence, and final art/audio assets are planned for subsequent milestones.
