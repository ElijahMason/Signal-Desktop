<!-- Copyright 2024 Signal Messenger, LLC -->
<!-- SPDX-License-Identifier: AGPL-3.0-only -->

# AGENTS.md

## Cursor Cloud specific instructions

Signal Desktop is an Electron desktop app (TypeScript + React/Redux, SQLCipher
storage). Standard dev/build/test commands live in `CONTRIBUTING.md` and the
`scripts` block of `package.json` — use those as the source of truth. Notable
ones: `pnpm run generate` (build JS/CSS assets), `pnpm run lint`,
`pnpm run test-node`, `pnpm start` (run the app), `pnpm run dev:transpile` /
`pnpm run dev:styles` (watch rebuilds), `pnpm run dev` (Storybook).

Non-obvious caveats for this environment:

- **Node version / PATH shadowing.** The repo requires the Node version pinned
  in `.nvmrc` (currently 24.15.0), installed via nvm. A different Node
  (`/exec-daemon/node`, v22) is earlier in `PATH` for *non-login*, *non-interactive*
  shells and will shadow it. Interactive/login shells are fine because `~/.bashrc`
  prepends the nvm bin (and `~/.profile` sources `~/.bashrc`). When running
  commands non-interactively, use a login shell (`bash -lc '…'`) or prepend
  `"$HOME/.nvm/versions/node/v24.15.0/bin"` to `PATH`. `pnpm` is a corepack shim
  inside that same nvm bin dir.
- **Electron needs a display.** `DISPLAY=:1` (Xvfb-backed) is available, so
  `pnpm start`, `pnpm run test-node` (electron-mocha) and the mock tests all run.
- **The app connects to STAGING and shows a QR device-link screen on first run.**
  You cannot link/register without a real primary phone (Android/iOS on staging)
  or a spare phone number for standalone SMS registration. Most of Preferences is
  disabled until the app is linked. So a fresh `pnpm start` reaching the
  "Scan this code…" screen is the expected "it runs" state, not a failure.
- **Exercise core messaging without a phone via the mock server.** The project's
  end-to-end harness (`@signalapp/mock-server`) links a real app instance to a
  fake server and sends/receives real messages. Run all: `pnpm run test-mock`.
  Run one file: `node_modules/.bin/mocha --require ts/test-mock/setup-ci.node.ts ts/test-mock/messaging/twoClients_test.node.ts`
  (`.mocharc.json` wires the `tsx` loader). This is the right way to validate
  messaging-related changes.
- **Visual capture of mock tests.** Mock tests open Electron windows at the same
  coordinates (fully overlapping). To screenshot/record more than one, retile
  them with `xdotool` (e.g. `DISPLAY=:1 xdotool search --name Signal` then
  `windowmove`/`windowsize`). The windows only live for the test's duration.
- The `electron-builder` "Could not detect abi …" message during install is
  harmless (see `CONTRIBUTING.md`); install still succeeds.
