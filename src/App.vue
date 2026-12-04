<script setup>
import SimpleKeyboard from './components/SimpleKeyboard.vue';
import { reactive, ref, onMounted, onUnmounted, computed, watch, nextTick } from 'vue'
import WordRow from './components/WordRow.vue';
import TickSoundSrc from '/sounds/tick.mp3'
import WinSoundSrc from '/sounds/win.mp3'
import LoseSoundSrc from '/sounds/lose.mp3'
import WordList from './assets/wordlist.json'
import { gameHasProgress, normalizeKey, shouldPreserveKeyDefault, shouldSubmitInsteadOfButton, trackDialogEnter, trapTab } from './game.js'

const HARD_MODE_KEY = "wordle-hard-mode"

const readHardMode = () => {
  try {
    return localStorage.getItem(HARD_MODE_KEY) === "1"
  } catch {
    return false
  }
}

const writeHardMode = (enabled) => {
  try {
    localStorage.setItem(HARD_MODE_KEY, enabled ? "1" : "0")
    return true
  } catch {
    return false
  }
}

let tick = new Audio(TickSoundSrc)
let win = new Audio(WinSoundSrc)
let lose = new Audio(LoseSoundSrc)
let errorTimer = 0
let swallowEnterUp = false
const confirmHardMode = ref(false)
const cancelButton = ref(null)
const dialogPanel = ref(null)
const roundId = ref(0)

const play = (audio) => {
  audio.play().catch(() => {})
}

const state = reactive({
  solution: "",
  guesses: ["","","","","",""],
  availableWords: WordList.words,
  currentGuessIndex: 0,
  hardMode: readHardMode(),
  error: "",
  guessedLetters: {
    miss: [],
    found: [],
    hint: []
  }
})

const wonGame = computed(() =>
  state.currentGuessIndex > 0 &&
  state.guesses[state.currentGuessIndex - 1] === state.solution
)

const lostGame = computed(() =>
  !wonGame.value && state.currentGuessIndex >= 6
)

watch(wonGame, (won) => {
  if (won) play(win)
})

watch(lostGame, (lost) => {
  if (lost) play(lose)
})

const pickSolution = () => {
  const words = state.availableWords
  return words[Math.floor(Math.random() * words.length)].toLowerCase()
}

const resetRound = () => {
  state.solution = pickSolution()
  state.guesses = ["", "", "", "", "", ""]
  state.currentGuessIndex = 0
  state.error = ""
  state.guessedLetters = { miss: [], found: [], hint: [] }
  window.clearTimeout(errorTimer)
  roundId.value += 1
}

const refreshPage = (event) => {
  if (confirmHardMode.value) return
  resetRound()
  event?.currentTarget?.blur?.()
}

const cancelHardModeSwitch = () => {
  confirmHardMode.value = false
}

const confirmHardModeSwitch = () => {
  state.hardMode = !state.hardMode
  writeHardMode(state.hardMode)
  confirmHardMode.value = false
  resetRound()
}

const requestHardModeToggle = (event) => {
  if (confirmHardMode.value) return
  const currentGuess = state.guesses[state.currentGuessIndex] || ""
  if (!gameHasProgress(state.currentGuessIndex, currentGuess)) {
    state.hardMode = !state.hardMode
    writeHardMode(state.hardMode)
    event?.currentTarget?.blur?.()
    return
  }
  confirmHardMode.value = true
}

watch(confirmHardMode, async (open) => {
  if (!open) return
  await nextTick()
  cancelButton.value?.focus()
})

const showError = (message) => {
  state.error = message
  window.clearTimeout(errorTimer)
  errorTimer = window.setTimeout(() => {
    state.error = ""
  }, 2500)
}

const recordGuess = (currentGuess) => {
  state.currentGuessIndex++
  for (let i = 0; i < currentGuess.length; i++) {
    const c = currentGuess.charAt(i)
    if (c === state.solution.charAt(i)) {
      state.guessedLetters.found.push(c)
    } else if (state.solution.includes(c)) {
      state.guessedLetters.hint.push(c)
    } else {
      state.guessedLetters.miss.push(c)
    }
  }
  play(tick)
}

const handleInput = (key) => {
  if (confirmHardMode.value || state.currentGuessIndex >= 6 || wonGame.value) {
    return
  }

  const normalized = normalizeKey(key)
  if (!normalized) return

  const currentGuess = state.guesses[state.currentGuessIndex]

  if (normalized === "{enter}") {
    if (currentGuess.length !== 5) return
    state.error = ""
    if (state.hardMode && !state.availableWords.includes(currentGuess)) {
      showError("⚠️ Real Words only in Hard Mode!")
      return
    }
    recordGuess(currentGuess)
    return
  }

  if (normalized === "{bksp}") {
    state.guesses[state.currentGuessIndex] = currentGuess.slice(0, -1)
    play(tick)
    return
  }

  if (currentGuess.length < 5) {
    state.guesses[state.currentGuessIndex] += normalized
    play(tick)
  }
}

const noteEnter = (type, event) => {
  const next = trackDialogEnter(swallowEnterUp, {
    type,
    key: event.key,
    dialogOpen: confirmHardMode.value,
    repeat: event.repeat,
  })
  swallowEnterUp = next.swallowEnterUp
  return next.ignore
}

const dialogButtons = () => {
  const panel = dialogPanel.value
  return panel ? [...panel.querySelectorAll("button")] : []
}

const onKeyDown = (event) => {
  noteEnter("down", event)
  if (confirmHardMode.value && event.key === "Tab") {
    const buttons = dialogButtons()
    const index = buttons.indexOf(document.activeElement)
    const decision = trapTab(index, buttons.length, event.shiftKey, index !== -1)
    if (decision.prevent) {
      event.preventDefault()
      buttons[decision.index]?.focus()
    }
    return
  }
  if (confirmHardMode.value && (event.key === "Enter" || event.key === " ")) {
    if (!dialogPanel.value?.contains(document.activeElement)) event.preventDefault()
    return
  }
  if (confirmHardMode.value || event.key !== "Enter") return
  const gameControl = event.target?.closest?.("[data-game-control]")
  if (!gameControl) return
  const currentGuess = state.guesses[state.currentGuessIndex] || ""
  if (shouldSubmitInsteadOfButton(currentGuess, state.currentGuessIndex, wonGame.value)) {
    event.preventDefault()
  }
}

const onKeyUp = (event) => {
  if (noteEnter("up", event)) {
    event.preventDefault()
    return
  }
  const insideDialog = !!dialogPanel.value?.contains(document.activeElement)
  const onGameControl = !!document.activeElement?.closest?.("[data-game-control]")
  if (confirmHardMode.value) {
    if (event.key === "Escape") cancelHardModeSwitch()
    if (!shouldPreserveKeyDefault(event.key, true, insideDialog)) event.preventDefault()
    return
  }
  if (shouldPreserveKeyDefault(event.key, false, false, onGameControl)) return
  event.preventDefault()
  handleInput(event.key)
}

onMounted(() => {
  window.addEventListener("keydown", onKeyDown)
  window.addEventListener("keyup", onKeyUp)
  state.solution = pickSolution()
})

onUnmounted(() => {
  window.removeEventListener("keydown", onKeyDown)
  window.removeEventListener("keyup", onKeyUp)
  window.clearTimeout(errorTimer)
})
</script>

<template>
  <main class="wordle-shell">
    <div class="game-content" :inert="confirmHardMode || null">
      <header class="game-header">
        <div><p class="eyebrow">FIVE LETTERS · SIX GUESSES</p><h1>Wordle<span aria-hidden="true">.</span></h1></div>
        <div class="game-controls">
          <button type="button" data-game-control @click="refreshPage">New game</button>
          <button type="button" data-game-control :aria-pressed="state.hardMode" @click="requestHardModeToggle">Hard mode: {{ state.hardMode ? 'on' : 'off' }}</button>
        </div>
      </header>
      <div class="color-key" aria-label="Color feedback guide"><span><i class="correct" aria-hidden="true"></i>Right place</span><span><i class="present" aria-hidden="true"></i>Wrong place</span><span><i class="absent" aria-hidden="true"></i>Not in word</span></div>
      <section class="word-grid" aria-label="Six guesses of five letters">
        <word-row v-for="(guess, i) in state.guesses" :key="`${roundId}-${i}`" :value="guess" :solution="state.solution" :submitted="i < state.currentGuessIndex" :aria-label="`Guess ${i + 1}`" />
      </section>
      <div class="game-status" role="status" aria-live="polite" aria-atomic="true">
        <p v-if="wonGame" class="result">Solved in {{ state.currentGuessIndex }} {{ state.currentGuessIndex === 1 ? 'guess' : 'guesses' }}.</p>
        <p v-else-if="lostGame" class="result">Out of tries. The word was <strong>{{ state.solution.toUpperCase() }}</strong>.</p>
        <p v-else-if="state.error" class="error">{{ state.error }}</p>
        <p v-else>Guess {{ state.currentGuessIndex + 1 }} of 6 <span>· Type a five-letter word</span></p>
      </div>
      <simple-keyboard :key="roundId" @onKeyPress="handleInput" :guessedLetters="state.guessedLetters" />
      <p class="game-note">{{ state.hardMode ? 'Hard mode: dictionary words only.' : 'Use your keyboard or tap the letters.' }}</p>
    </div>
    <div v-if="confirmHardMode" class="dialog-backdrop" @click.self="cancelHardModeSwitch">
      <div ref="dialogPanel" role="dialog" aria-modal="true" aria-labelledby="hard-mode-title" class="confirm-panel">
        <h2 id="hard-mode-title">Start a new game?</h2>
        <p>Changing hard mode clears this board and picks a new word.</p>
        <div class="dialog-actions">
          <button ref="cancelButton" type="button" @click="cancelHardModeSwitch">Cancel</button>
          <button type="button" class="confirm" @click="confirmHardModeSwitch">New game</button>
        </div>
      </div>
    </div>
  </main>
</template>
