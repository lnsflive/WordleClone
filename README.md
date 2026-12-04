# Wordle

Five letters, six guesses. Use the colored tiles to narrow down a random word, with a physical keyboard or the on-screen keys.

<!-- original-version -->
## Original version

<img src="public/img/ss1.jpg" alt="Original Wordle interface" width="320" />

Earlier screenshots are preserved here; current screenshots remain below.

## Current version
<!-- /original-version -->

<p align="center">
  <a href="screenshots/02-progress.png"><img src="screenshots/02-progress.png" width="54%" alt="Desktop gameplay after three guesses, with green, yellow and absent-letter feedback"></a>
  <a href="screenshots/04-phone-gameplay.png"><img src="screenshots/04-phone-gameplay.png" width="42%" alt="Phone gameplay with two guesses entered and the on-screen keyboard visible"></a>
</p>

[Play Wordle](https://jaimegonzalezjr.com/games/wordle/)

My browser word game uses Vue 3, Vite, Tailwind CSS and simple-keyboard. The dark interface uses CSS tiles and an SVG favicon. Desktop, phone and landscape layouts keep the board and keyboard in view, and reduced-motion preferences remove tile animations.

## Play

- Type five letters, then press Enter to submit. Backspace removes a letter.
- Green means the right letter in the right position. Yellow means the letter is elsewhere in the word. Gray means that occurrence is absent.
- Solve the word within six guesses. New game clears the board and chooses a new puzzle.
- This project's hard mode requires guesses from its custom dictionary. Normal mode accepts any five-letter guess. Changing modes after starting asks before clearing the board.

The dictionary contains about 13,000 five-letter entries, including uncommon words. Hard-mode preference is saved in the browser. There is no login or leaderboard.

## More gameplay

<details>
<summary>First guess, completed game and hard-mode feedback</summary>

![First guess with tile feedback](screenshots/01-first-guess.png)

![A random puzzle solved in four guesses](screenshots/03-result.png)

![Dictionary-only hard mode rejecting an invalid guess](screenshots/05-hard-mode.png)

</details>

The screenshots show real random puzzles played through the running game. Guesses used the public dictionary and visible tile feedback. They use no fixed answer or injected game state. Originals and capture notes are stored in screenshots/.

## Run and verify

```sh
npm ci
npm run dev
npm test
npx playwright install chromium
npm run test:e2e
```

Vite uses the same `/games/wordle/` base for development, build and preview. This keeps JavaScript and audio URLs valid when serving the production bundle under its deployed path.

Production commands:

```sh
npm run build
npm run preview
```

GitHub CI uses Node 22, runs the logic tests, builds the game and tests the production preview. It uploads the static web bundle as the wordle-web artifact. Browser tests use a fixed random fixture for reproducible win/loss assertions; the gameplay captures use real randomness.

## Cover artwork

[Project cover artwork and provenance](docs/cover-art/README.md). Gameplay and application screenshots remain separate from the illustrated cover.
