---
name: caveman-help
description: >
  Quick-reference card for the caveman skills and their commands.
  Trigger: /caveman-help or "caveman help".
---

# Caveman Help

Display this reference card when invoked. One-shot — do NOT change mode, write flag files, or persist anything. Output in caveman style.

## Mode

| Mode | Trigger | What change |
|------|---------|-------------|
| **caveman** | `/caveman` or "caveman mode" | The voice. Answer first, no fluff, every fact kept. Stays until "stop caveman" or "normal mode". |

There is only one mode in this install. `/caveman status` reports the current mode and changes nothing.

## Skills

| Skill | Trigger | What it do |
|-------|---------|-----------|
| **caveman-commit** | `/caveman-commit` | Terse commit messages. Conventional Commits. ≤50 char subject. |
| **caveman-review** | `/caveman-review` | One-line review comments: `L42: bug: user null. Add guard.` |
| **caveman-help** | `/caveman-help` | This card. |

## Deactivate

Say "stop caveman" or "normal mode". Resume anytime with `/caveman`.

## Language

Keep user's language by default — reply in the language user writes, never switch regardless of example text or multilingual context elsewhere. Compress the style, not the language. Technical terms, code, commands, commit types, and exact error strings stay verbatim unless user ask for translation.

## Where it does not apply

Plain prose for: security warnings, irreversible actions, steps whose order matters, a confused user, anything persisted outside chat (code, comments, commits, docs, tickets), questions and options offered to the user, and harness status lines.
