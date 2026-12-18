# App ENEM — Agent instructions

Android study app for the ENEM exam, Capacitor (web running in the WebView), with offline questions, study sessions, full mock exam, Vingança de Erros spaced repetition, essay grading and an AI grading board. Distributed as APK in two versions sharing the same open-source repository: a public version with open sign-up and a full AI version. The released app requires login; during development it opens without login.

This file is only the entry point. The rules and decisions live in `documentacao.md` and `docs/`.

## Before starting any step

1. Read `docs/estado-atual.md` (where work stopped), `documentacao.md` (scope, skills table, execution rules) and `docs/fases.md` (current phase).
2. Read **only** the files in `docs/` listed for that phase in `docs/fases.md`.
3. A decision that is not in `docs/` does not exist. If the step requires a new decision, stop and ask the project owner instead of inventing.

## Skills

4. Project skills live in `.qoder/skills/<name>/SKILL.md`. Load explicitly the skills listed for the phase in the `documentacao.md` table, announcing which skill and which command will be used **before** executing.
5. If a required skill is missing in the environment, warn before proceeding.
6. **Caveman** (phases 2 to 11): reduces verbosity. Turn it off for security warnings, irreversible actions and output meant for the owner to read in full. Never shorten code, commands, paths, errors, numbers or units.

## Execution and delivery

7. Every execution prompt ends with a report: skills applied, files changed, rules checked and open items. Without that report the task is not finished.
8. The phase diff is reviewed before the next phase starts.
9. No commit, push or publication without explicit authorization from the project owner.
10. No scope or data model change without a decision recorded in `docs/`.
11. Update `docs/estado-atual.md` at the end of every step: what is done, what changed and what the next step is, with the date.
12. When a step changes UI, verify it visually before reporting it as done: install the debug APK on a device or emulator, take screenshots with `adb exec-out screencap -p`, **read the images**, and fix the layout/interface problems found. Use `adb shell uiautomator dump` for the WebView container bounds (element geometry comes from the DOM via `chrome://inspect`), `adb shell input keyevent 4` for the back button and `adb logcat` for errors. The Qoder built-in browser is not a substitute. Workflow details in `docs/interface-e-android.md`.
