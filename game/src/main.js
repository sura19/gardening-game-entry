// Moonshift Harvest — boot and the one loop: input is read by its own handlers,
// the world only changes when the player acts or a day ends, and the renderer
// paints what is there every animation frame.
//
// ?seed=N fixes the weather rolls. ?shot=cover|title|harvest|results (with
// &seed=N) stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.
import { GOAL_COINS } from './config.js';
import { createRandom } from './random.js';
import { createGarden, endDay } from './garden.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_PLAY, SCREEN_RESULTS, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';
import { soundDay, soundWin } from './sound.js';

const BEST_KEY = 'moonshift-harvest-best';
const NIGHT_MS = 1500;
const MESSAGE_MS = 2600;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 7;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const garden = createGarden(createRandom(seed));
const renderer = createRenderer(canvas);

const view = {
  garden,
  screen: SCREEN_TITLE,
  tool: 'plant',
  seedId: 'sunberry',
  hoverPlot: -1,
  mouse: { x: 640, y: 400 },
  message: '',
  best: readBest(),
  night: false,
};

let messageTimer = 0;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function showMessage(message) {
  view.message = message;
  if (status) status.textContent = message;
  window.clearTimeout(messageTimer);
  messageTimer = window.setTimeout(() => { view.message = ''; }, MESSAGE_MS);
}

function finishRun() {
  if (garden.earned > view.best) {
    view.best = garden.earned;
    saveBest(view.best);
  }
  if (garden.won) soundWin();
}

const input = createInput(canvas, {
  garden: () => garden,
  view: () => view,
  onPointer: (pointer) => {
    view.mouse = { x: pointer.x, y: pointer.y };
    view.hoverPlot = pointer.plot;
  },
  onAction: (message) => showMessage(message),
  onStart: () => {
    view.screen = SCREEN_PLAY;
    showMessage('Day 1 — plant seeds, water them, end the day to grow them!');
  },
  onEndDay: () => {
    if (garden.over || view.night) return;
    soundDay();
    endDay(garden);
    garden.night = false;
    if (garden.over) {
      view.screen = SCREEN_RESULTS;
      finishRun();
      showMessage(garden.won ? 'Season won!' : 'Season over — try again!');
    } else {
      view.night = true;
      window.setTimeout(() => { view.night = false; }, NIGHT_MS);
    }
  },
  onRestart: () => {
    const fresh = createGarden(createRandom(seed));
    Object.assign(garden, fresh);
    view.screen = SCREEN_TITLE;
    view.tool = 'plant';
    view.seedId = 'sunberry';
    view.night = false;
    showMessage('A new season begins — good luck, gardener!');
  },
});

function runShot(name) {
  const screen = stageShot(name, garden, view);
  view.screen = screen;
  if (screen === SCREEN_RESULTS) finishRun();
  let painted = 0;
  function paint() {
    renderer.draw(view);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  function frame() {
    renderer.draw(view);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

// A read-only handle for automated play-tests (Playwright): the live garden and
// view, so a test can assert the rules instead of guessing from pixels.
window.__moonshift = { garden, view };
