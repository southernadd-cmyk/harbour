# Two-room visual test

Arrival Pier and Harbour Office use the original full-size animated winter backgrounds and Edwin's eight-direction V2 atlas. Click a floor point to walk, or choose an object using the scan overlay. Walk to and use the office door to enter; examine the ledger, stove or chart; use the open door to return to the pier.

The Next switch moves the highlight in two-switch mode. The Select switch chooses the highlighted action. In one-switch mode, wait for the highlight, then press your switch. Settings include one-/two-switch mode, reduced motion and speech. Keyboard-emulated integration tests are not physical-switch verification.

For local testing, run `python3 -m http.server 8765` from the repository root, then open `http://127.0.0.1:8765/playtest/`. Run `node --test playtest/movement.test.cjs` for movement logic. Install Playwright and Chromium to run the browser test using the same local server.

Pages deploys only these visual test files, sprites and first two backgrounds. It does not stage story spoilers or the Blender sources. Set the Pages publishing source to GitHub Actions in repository settings before deployment. This is explicitly not yet a compiled AGS/ScummVM game.
