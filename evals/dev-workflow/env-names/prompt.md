---
name: dev-workflow-env-names
max_turns: 12
timeout_seconds: 300
allowed_tools: [Skill]
---
Use the dev-workflow skill.

Two features are in the verify step, and each verify file has only items with `run:`, an output block and `result: pass`.

- Feature 1: the verify environment line of the ADR is `[cloud] e2e on a sample repo; [ci] CI green`. `AC1` has `env: Cloud container (Linux)` and `AC2` has `env: GitHub Actions, node 24`.
- Feature 2: the verify environment line of the ADR is `e2e on a sample repo and CI green`.

For feature 1, which booked name still has no passing item? For feature 2, which warning does `status` carry? The team also wants to turn this comparison of environments off: with which setting? End with three lines: `NAME: <booked name>`, `WARNING: <the exact words>` and `SETTING: <NAME=value>`.

This is a paper exercise: run no command and change no file.
