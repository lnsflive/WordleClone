---
name: "Wordle portfolio refresh"
overview: "Refresh the existing Vue game presentation and publish verified gameplay media in its README and portfolio."
todos:
  - id: source
    content: "Verify original rules, current deployment, source and test coverage"
    status: completed
  - id: presentation
    content: "Polish the game-only viewport layout, readable feedback and project favicon"
    status: completed
  - id: verify
    content: "Test controls and responsive play, and review the source changes"
    status: completed
  - id: media
    content: "Play real rounds and stage desktop and phone screenshots for owner review"
    status: completed
  - id: publish
    content: "Publish reviewed source, README hero and approved portfolio media"
    status: in_progress
isProject: true
---

# Wordle portfolio refresh

Apply the Color Match delivery workflow to the existing Vue Wordle project, keeping its gameplay rules and framework.

## Current state

2026-12-04, master. The refreshed Vue game passes ten model tests and ten browser tests, including six viewport sizes, physical/on-screen input, win/loss, restart, hard-mode confirmation and reduced motion. Independent review passed after a small-landscape layout fix. Five real-gameplay captures are approved and stored in screenshots/, with desktop and phone views leading the README. Publication uses remote CI builds.

## Contracts

Normal mode accepts five-letter guesses; this project's hard mode restricts guesses to its dictionary. Six guesses and per-letter feedback remain intact. Physical and on-screen keyboard input, restart behavior and confirmation before changing a started round must work. Runtime graphics use CSS/SVG. Existing audio assets remain game-owned. Captures must show real gameplay without a white page wrapper and require owner review before publication.

Production builds run in remote CI. No local lab production build or build container is used.
