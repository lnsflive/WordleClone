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
    status: completed
isProject: true
---

# Wordle portfolio refresh

Apply the Color Match delivery workflow to the existing Vue Wordle project, keeping its gameplay rules and framework.

## Outcome

The refreshed game is deployed from the Node 22 CI bundle at 030bcdb. Ten model tests and ten production-preview browser tests pass. The owner approved all five real-random gameplay captures, which are public in screenshots/ and lead the README. Portfolio commit 9146bce imports all five as WebP, replaces the thumbnail and improves the case study. Its CI and Cloudflare deployment passed. Live checks verified the game at six viewport sizes plus the portfolio thumbnail, image carousel, source link and media assets.

The initial production-preview check exposed a base-path mismatch: a build-only CLI flag did not configure preview. The shared Vite base now governs development, build and preview; unchanged startup assertions pass against production.

## Current state

2026-12-04, master at 030bcdb. Source, approved captures and README hero are pushed. The CI-built game and the five-image portfolio gallery are live and independently checked. All work in this plan is delivered.

## Contracts

Normal mode accepts five-letter guesses; this project's hard mode restricts guesses to its dictionary. Six guesses and per-letter feedback remain intact. Physical and on-screen keyboard input, restart behavior and confirmation before changing a started round must work. Runtime graphics use CSS/SVG. Existing audio assets remain game-owned. Captures must show real gameplay without a white page wrapper and require owner review before publication.

Production builds run in remote CI. No local lab production build or build container is used.
