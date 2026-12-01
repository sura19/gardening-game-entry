// Moonshift Harvest — mouse and keyboard. It only translates clicks and keys
// into game actions; the rules live in garden.js, the drawing in render.js.
import { CROPS, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { buySeed, harvestPlot, plantSeed, waterPlot } from './garden.js';
import {
  endDayRect, inRect, plotRect, seedCardRect, startButtonRect, toolButtonRect,
} from './render.js';
import { soundClick, soundHarvest, soundPlant, soundWater } from './sound.js';

/** The restart button on the results screen (same box the renderer draws). */
export function restartButtonRect() {
  const button = startButtonRect();
  return { x: button.x, y: button.y - 90, width: button.width, height: 56 };
}

/** Where a pointer event lands in the canvas's own 1280x800 coordinates. */
function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
  };
}

/**
 * Wire up the canvas. `hooks` is what the game loop owns: the current view,
 * and the actions the player can trigger (start, end the day, restart).
 * Returns an object the loop uses to read the pointer's current spot.
 */
export function createInput(canvas, hooks) {
  const pointer = { x: VIEW_WIDTH / 2, y: VIEW_HEIGHT / 2, plot: -1 };

  function updatePointer(event) {
    const point = canvasPoint(canvas, event);
    pointer.x = point.x;
    pointer.y = point.y;
    pointer.plot = -1;
    for (let i = 0; i < 12; i += 1) {
      if (inRect(plotRect(i), point.x, point.y)) pointer.plot = i;
    }
    hooks.onPointer(pointer);
  }

  function actOnBed(index) {
    const garden = hooks.garden();
    const view = hooks.view();
    if (garden.over) return;
    if (view.tool === 'water') {
      const message = waterPlot(garden, index);
      if (message) { soundWater(); hooks.onAction(message); }
    } else if (view.tool === 'harvest') {
      const message = harvestPlot(garden, index);
      if (message) { soundHarvest(); hooks.onAction(message); }
      else hooks.onAction('Nothing ready here yet — wait for READY!');
    } else {
      const message = plantSeed(garden, index, view.seedId);
      if (message) { soundPlant(); hooks.onAction(message); }
      else if (garden.plots[index].cropId) hooks.onAction('That bed is already planted.');
      else hooks.onAction(`No ${view.seedId} seeds left — click the seed card to buy one.`);
    }
  }

  function click(point) {
    const view = hooks.view();
    const garden = hooks.garden();
    if (view.screen === 'title') {
      if (inRect(startButtonRect(), point.x, point.y)) { soundClick(); hooks.onStart(); }
      return;
    }
    if (view.screen === 'results') {
      if (inRect(restartButtonRect(), point.x, point.y)) { soundClick(); hooks.onRestart(); }
      return;
    }
    if (garden.over) return;
    // Seed cards: pick the seed; a card with none left buys one first.
    for (let i = 0; i < CROPS.length; i += 1) {
      if (inRect(seedCardRect(i), point.x, point.y)) {
        const crop = CROPS[i];
        if ((garden.seeds[crop.id] ?? 0) <= 0) {
          const bought = buySeed(garden, crop.id);
          if (bought) { soundClick(); hooks.onAction(bought); }
          else { hooks.onAction(`Not enough coins for a ${crop.name} seed.`); return; }
        }
        view.tool = 'plant';
        view.seedId = crop.id;
        soundClick();
        hooks.onAction(`${crop.name} seed in hand — click an empty bed.`);
        return;
      }
    }
    // Tool buttons.
    for (const toolId of ['plant', 'water', 'harvest']) {
      if (inRect(toolButtonRect(toolId), point.x, point.y)) {
        view.tool = toolId;
        soundClick();
        hooks.onAction(toolId === 'water' ? 'Watering can in hand — click a bed to water it.'
          : toolId === 'harvest' ? 'Harvest basket in hand — click a READY crop.'
          : 'Planting — pick a seed, then click an empty bed.');
        return;
      }
    }
    // End day.
    if (inRect(endDayRect(), point.x, point.y)) {
      hooks.onEndDay();
      return;
    }
    // Beds.
    for (let i = 0; i < 12; i += 1) {
      if (inRect(plotRect(i), point.x, point.y)) {
        actOnBed(i);
        return;
      }
    }
  }

  function key(event) {
    const view = hooks.view();
    const garden = hooks.garden();
    const pressed = event.key.toLowerCase();
    if (view.screen === 'title' && (pressed === 'enter' || pressed === ' ')) {
      event.preventDefault();
      hooks.onStart();
      return;
    }
    if (view.screen === 'results' && pressed === 'r') {
      hooks.onRestart();
      return;
    }
    if (view.screen !== 'play' || garden.over) return;
    const seedIndex = ['1', '2', '3', '4', '5', '6'].indexOf(pressed);
    if (seedIndex >= 0) {
      view.tool = 'plant';
      view.seedId = CROPS[seedIndex].id;
      hooks.onAction(`${CROPS[seedIndex].name} seed in hand — click an empty bed.`);
      return;
    }
    if (pressed === 'w') { view.tool = 'water'; hooks.onAction('Watering can in hand.'); }
    else if (pressed === 'h') { view.tool = 'harvest'; hooks.onAction('Harvest basket in hand.'); }
    else if (pressed === 'e') hooks.onEndDay();
    else if (pressed === 'r') hooks.onRestart();
  }

  canvas.addEventListener('mousemove', updatePointer);
  canvas.addEventListener('mousedown', (event) => {
    updatePointer(event);
    click({ x: pointer.x, y: pointer.y });
  });
  window.addEventListener('keydown', key);
  return { pointer };
}
