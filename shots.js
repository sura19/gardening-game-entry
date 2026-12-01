// Moonshift Harvest — the screenshot scenes behind ?shot=cover|title|harvest|results.
// Each scene plays the real rules forward from a fresh garden for a fixed number
// of days, driven by a small scripted gardener, so the frame is what a real game
// looks like and the same seed always gives the same frame.
import { CROPS, STAGE_READY } from './config.js';
import { endDay, harvestPlot, plantSeed, waterPlot } from './garden.js';
import { plotRect } from './render.js';

/** Water every bed that is not already wet. */
function waterAll(garden) {
  for (let i = 0; i < garden.plots.length; i += 1) waterPlot(garden, i);
}

/** Harvest every READY bed. */
function harvestAll(garden) {
  for (let i = 0; i < garden.plots.length; i += 1) harvestPlot(garden, i);
}

/** End the day and clear the night flag, so the next frame is dawn, not night. */
function nextDay(garden) {
  endDay(garden);
  garden.night = false;
}

/** Plant `cropId` in bed `index` when the bed is empty and a seed is held. */
function plant(garden, index, cropId) {
  plantSeed(garden, index, cropId);
}

/**
 * The cover: day 5 in summer, beds at every stage of growth, the watering can
 * in hand over a thirsty bed, a full seed pouch and a harvest basket that
 * already holds coins.
 */
function stageCover(garden, view) {
  // Day 1 (spring): corn and pepper go in early — they pay late but big.
  plant(garden, 0, 'corn'); plant(garden, 1, 'corn');
  plant(garden, 2, 'pepper'); plant(garden, 3, 'pepper');
  plant(garden, 4, 'moonmelon'); plant(garden, 5, 'sunberry');
  plant(garden, 6, 'turnip'); plant(garden, 7, 'pea');
  waterAll(garden);
  nextDay(garden);
  // Day 2 (summer): fill the last beds, keep everything watered.
  plant(garden, 8, 'sunberry'); plant(garden, 9, 'pea');
  plant(garden, 10, 'turnip'); plant(garden, 11, 'moonmelon');
  waterAll(garden);
  nextDay(garden);
  // Day 3 (autumn): the pea is ready — harvest it, replant sunberry.
  harvestAll(garden);
  plant(garden, 7, 'sunberry');
  waterAll(garden);
  nextDay(garden);
  // Day 4 (winter): sunberry and turnip come ready; replant fast peas.
  harvestAll(garden);
  plant(garden, 5, 'pea'); plant(garden, 6, 'pea');
  waterAll(garden);
  nextDay(garden);
  // Day 5 (spring again): water everything, leave the beds at mixed stages,
  // and hold the watering can over a thirsty bed.
  waterAll(garden);
  view.tool = 'water';
  view.seedId = 'sunberry';
  const rect = plotRect(4);
  view.mouse = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  view.hoverPlot = 4;
  view.screen = 'play';
}

/**
 * The harvest moment: day 7, a garden full of READY crops, the basket in hand,
 * and the feed already showing coins from the first picks of the morning.
 * Ripe crops wait patiently — nothing is picked before the screenshot's day,
 * so the beds are full of fruit instead of empty dirt.
 */
function stageHarvest(garden, view) {
  // Day 1: slow crops and quick crops go in together.
  plant(garden, 0, 'corn'); plant(garden, 1, 'pepper');
  plant(garden, 2, 'moonmelon'); plant(garden, 3, 'sunberry');
  plant(garden, 4, 'turnip'); plant(garden, 5, 'pea');
  plant(garden, 6, 'pea'); plant(garden, 7, 'sunberry');
  waterAll(garden); nextDay(garden);
  // Day 2: fill the last beds.
  plant(garden, 8, 'turnip'); plant(garden, 9, 'sunberry');
  plant(garden, 10, 'pea'); plant(garden, 11, 'moonmelon');
  waterAll(garden); nextDay(garden);
  // Days 3-6: water only. Crops ripen on their own schedules and wait.
  for (let day = 3; day <= 6; day += 1) {
    waterAll(garden);
    nextDay(garden);
  }
  // Day 7: pick two ready crops for the feed, leave the rest READY.
  let picked = 0;
  for (let i = 0; i < garden.plots.length && picked < 2; i += 1) {
    const plot = garden.plots[i];
    if (plot.cropId && plot.stage === STAGE_READY) { harvestPlot(garden, i); picked += 1; }
  }
  view.tool = 'harvest';
  view.seedId = 'sunberry';
  const readyIndex = garden.plots.findIndex((plot) => plot.cropId && plot.stage === STAGE_READY);
  const rect = plotRect(readyIndex >= 0 ? readyIndex : 0);
  view.mouse = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  view.hoverPlot = readyIndex >= 0 ? readyIndex : 0;
  view.screen = 'play';
}

/**
 * The results: a full 12-day run by a greedy gardener — harvest everything
 * ready, replant the best-paying seed it can afford, water every bed, end the
 * day — then the season's verdict screen.
 */
function stageResults(garden, view) {
  const bestFirst = [...CROPS].sort((a, b) => (b.yield / b.days) - (a.yield / a.days));
  while (!garden.over) {
    harvestAll(garden);
    for (let i = 0; i < garden.plots.length; i += 1) {
      const plot = garden.plots[i];
      if (plot.cropId) continue;
      for (const crop of bestFirst) {
        if ((garden.seeds[crop.id] ?? 0) > 0) { plant(garden, i, crop.id); break; }
      }
      if (!garden.plots[i].cropId) {
        for (const crop of bestFirst) {
          if (garden.coins >= crop.cost) {
            garden.coins -= crop.cost;
            garden.spent += crop.cost;
            garden.seeds[crop.id] = (garden.seeds[crop.id] ?? 0) + 1;
            plant(garden, i, crop.id);
            break;
          }
        }
      }
    }
    waterAll(garden);
    nextDay(garden);
  }
  view.screen = 'results';
}

/**
 * Set `garden` and `view` to the named scene (cover, title, harvest, results;
 * anything else is the title) and return the screen to draw.
 */
export function stageShot(name, garden, view) {
  if (name === 'cover') { stageCover(garden, view); return 'play'; }
  if (name === 'harvest') { stageHarvest(garden, view); return 'play'; }
  if (name === 'results') { stageResults(garden, view); return 'results'; }
  view.screen = 'title';
  return 'title';
}
