# App ENEM — Agent instructions

Android study app for the ENEM exam, Capacitor (web running in the WebView), with offline questions, study sessions, full mock exam, Vingança de Erros spaced repetition, essay grading and an AI grading board. Distributed as a single public open-source APK with open sign-up; AI grading runs on the server (Supabase Edge Function, provider keys in Secrets, never in the APK). The released app requires login; during development it opens without login.

This file is only the entry point. The rules and decisions live in `documentacao.md` and `docs/`.

## Precedence and documentation hygiene

- **Precedence:** the owner's explicit instruction in the current conversation (a new decision must be recorded in `docs/` before becoming a pattern) > this file + canonical docs in `docs/` + `DESIGN.md` > the pasted step prompt. A step prompt is an execution script, not a source of truth. If a prompt contradicts `docs/` or this file, follow the canonical rule and report the divergence in the final report; if the contradiction requires a new product or data decision, stop and ask.
- Read only the files listed for the current step. Never read `docs/historico/` unless the task explicitly asks for historical research, and never read prompt blocks for completed steps.
- `docs/estado-atual.md` is current state, not a diary. Target <= 12 KB, one current summary plus short recent entries. Do not paste full reports, logs, measurements or file lists; record only outcome, decisions and next step. Replace or condense old entries instead of letting the file grow, moving history to `docs/historico/`.
- `docs/registro-telas.md` holds only what the next step needs: consolidated verification traps and the current tab map. Target <= 20 KB; completed subtask details go to `docs/historico/`.
- Keep one canonical source per subject (index in `documentacao.md`). Other docs reference it instead of copying rules. If duplicate rules diverge, report the conflict instead of choosing silently.
- **Never overwrite a docs section from an outdated copy or another chat.** Edit the current file in place; before ending a step or committing, inspect `git diff -- docs/` and report any decision that looks restored or overwritten instead of silently choosing.
- At the end of every step, compact or archive what became obsolete; never fix bloat by adding another dated block. Any new detail that is already evident from code, tests or `DESIGN.md` stays out of the docs.

## Before starting any step

1. Read `docs/estado-atual.md` (where work stopped), `documentacao.md` (scope, skills table, execution rules) and `docs/fases.md` (current phase).
2. Read **only** the files in `docs/` listed for that phase in `docs/fases.md`.
3. A decision that is not in `docs/` does not exist. If the step requires a new decision, stop and ask the project owner instead of inventing.
3.1 Only stop to ask when a **genuine new product or data-model decision** is missing. Never ask trivial or obvious questions that the repository already answers: visual/layout details, spacing, tokens, component reuse, file/pattern choices, or anything already settled by the reference prints, `docs/`, `DESIGN.md` or existing screens. In those cases decide using repository defaults and the closest existing pattern, then proceed and note the choice in the report. Asking the owner about things the repo already resolves, or repeatedly pausing for "continue/confirm", is a failure.

## Skills

4. Project skills live in `.qoder/skills/<name>/SKILL.md`. Load explicitly the skills listed for the phase in the `documentacao.md` table, announcing which skill and which command will be used **before** executing.
5. If a required skill is missing in the environment, warn before proceeding.
6. **Caveman** (phases 2 to 11): reduces verbosity. Turn it off for security warnings, irreversible actions and output meant for the owner to read in full. Never shorten code, commands, paths, errors, numbers or units.

## Execution and delivery

7. Every execution prompt ends with a report: skills applied, files changed, rules checked and open items. Without that report the task is not finished.
8. The phase diff is reviewed before the next phase starts.
9. No commit, push or publication without explicit authorization from the project owner.
10. No scope or data model change without a decision recorded in `docs/`.
11. Update `docs/estado-atual.md` at the end of every step with a few concise bullets: what is done, key decisions, and the next step, with the date. The final report also states any prompt/doc divergence found.
12. When a step changes UI, verify it visually before reporting it as done: install the debug APK on a device or emulator, take screenshots with `adb exec-out screencap -p`, **read the images**, and fix the layout/interface problems found. Use `adb shell uiautomator dump` for the WebView container bounds (element geometry comes from the DOM via `chrome://inspect`), `adb shell input keyevent 4` for the back button and `adb logcat` for errors. The Qoder built-in browser is not a substitute. Workflow details in `docs/interface-e-android.md`.
