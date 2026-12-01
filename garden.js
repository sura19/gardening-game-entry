// Moonshift Harvest — the garden's state and its rules. Nothing here draws or
// listens to input; it only answers "what happens when the player does X".
import {
  CROPS, GOAL_COINS, MOISTURE_DRY, MOISTURE_WET, PLOT_COUNT, SEASONS,
  STAGE_READY, START_COINS, START_SEEDS, TOTAL_DAYS, WEATHERS,
} from './config.js';

export const cropById = (id) => CROPS.find((crop) => crop.id === id);
export const seasonById = (id) => SEASONS.find((season) => season.id === id);

/** One empty bed: no crop, dry soil, nothing growing. */
export function emptyPlot() {
  return { cropId: null, stage: 0, growth: 0, moisture: MOISTURE_DRY, justHarvested: 0 };
}

/** A fresh garden: day 1, spring, starter coins and seeds, all beds empty. */
export function createGarden(random) {
  return {
    random,
    day: 1,
    seasonIndex: 0,
    coins: START_COINS,
    earned: 0,
    spent: 0,
    seeds: { ...START_SEEDS },
    harvests: { pea: 0, sunberry: 0, turnip: 0, moonmelon: 0, pepper: 0, corn: 0 },
    plots: Array.from({ length: PLOT_COUNT }, () => emptyPlot()),
    weather: WEATHERS[0],
    feed: [],
    over: false,
    won: false,
    night: false,
    nightCount: 0,
    plantedTotal: 0,
    wateredTotal: 0,
    harvestedTotal: 0,
    bestCrop: null,
    bestCropCount: 0,
  };
}

export function currentSeason(garden) {
  return SEASONS[garden.seasonIndex % SEASONS.length];
}

export function seasonName(garden) {
  return currentSeason(garden).name;
}

/** How many watered nights a crop still needs before it is READY. */
export function nightsLeft(plot) {
  if (!plot.cropId) return 0;
  return Math.max(0, cropById(plot.cropId).days - plot.growth);
}

/** A crop in its loved season grows one extra stage each watered night. */
export function lovesToday(garden, cropId) {
  return cropById(cropId).loves === currentSeason(garden).id;
}

/** The coin value of a harvest: double when the crop is harvested in its loved season. */
export function harvestValue(garden, cropId) {
  const crop = cropById(cropId);
  return lovesToday(garden, cropId) ? crop.yield * 2 : crop.yield;
}

function pushFeed(garden, text) {
  garden.feed.unshift(text);
  if (garden.feed.length > 5) garden.feed.length = 5;
}

/**
 * Plant a seed in an empty bed. Returns a short message for the feed, or null
 * when the bed is already planted or the player has no seed of that kind.
 */
export function plantSeed(garden, plotIndex, cropId) {
  const plot = garden.plots[plotIndex];
  const crop = cropById(cropId);
  if (!plot || plot.cropId) return null;
  if ((garden.seeds[cropId] ?? 0) <= 0) return null;
  garden.seeds[cropId] -= 1;
  plot.cropId = cropId;
  plot.stage = 0;
  plot.growth = 0;
  plot.justHarvested = 0;
  garden.plantedTotal += 1;
  const message = `Planted ${crop.name} — ready in ${crop.days} watered nights`;
  pushFeed(garden, message);
  return message;
}

/**
 * Water a bed: it becomes wet. Watering a planted bed is what makes it grow
 * tonight; watering an empty bed just wets the soil for tomorrow's seed.
 */
export function waterPlot(garden, plotIndex) {
  const plot = garden.plots[plotIndex];
  if (!plot) return null;
  if (plot.moisture === MOISTURE_WET) return null;
  plot.moisture = MOISTURE_WET;
  garden.wateredTotal += 1;
  const message = plot.cropId
    ? `Watered ${cropById(plot.cropId).name} — it will grow tonight`
    : 'Watered an empty bed — soil stays wet for tomorrow';
  pushFeed(garden, message);
  return message;
}

/**
 * Harvest a READY crop: coins in, harvest counted, the bed left empty and dry.
 * A loved-season harvest pays double — the feed says so, loudly.
 */
export function harvestPlot(garden, plotIndex) {
  const plot = garden.plots[plotIndex];
  if (!plot || !plot.cropId || plot.stage !== STAGE_READY) return null;
  const crop = cropById(plot.cropId);
  const loved = lovesToday(garden, plot.cropId);
  const value = harvestValue(garden, plot.cropId);
  garden.coins += value;
  garden.earned += value;
  garden.harvests[plot.cropId] += 1;
  garden.harvestedTotal += 1;
  if (garden.harvests[plot.cropId] > garden.bestCropCount) {
    garden.bestCrop = plot.cropId;
    garden.bestCropCount = garden.harvests[plot.cropId];
  }
  plot.cropId = null;
  plot.stage = 0;
  plot.growth = 0;
  plot.moisture = MOISTURE_DRY;
  plot.justHarvested = 6;
  const message = loved
    ? `+${value} coins! ${crop.name} loved ${seasonName(garden)} — DOUBLE harvest!`
    : `+${value} coins — harvested ${crop.name}`;
  pushFeed(garden, message);
  return message;
}

/** Buy one seed of a kind, when the player can afford it. */
export function buySeed(garden, cropId) {
  const crop = cropById(cropId);
  if (garden.coins < crop.cost) return null;
  garden.coins -= crop.cost;
  garden.spent += crop.cost;
  garden.seeds[cropId] = (garden.seeds[cropId] ?? 0) + 1;
  const message = `Bought 1 ${crop.name} seed for ${crop.cost} coins`;
  pushFeed(garden, message);
  return message;
}

/** Roll the next dawn's weather from the garden's seeded random. */
function rollWeather(garden) {
  const roll = garden.random.next();
  let edge = 0;
  for (const weather of WEATHERS) {
    edge += weather.chance;
    if (roll < edge) return weather;
  }
  return WEATHERS[0];
}

/**
 * End the day: night falls, the moon grows every watered crop one stage (two in
 * its loved season), soil dries by one step, and dawn brings a new season —
 * MOONSHIFT — and new weather. Rain waters every bed. On the last day the run
 * ends and the goal decides win or lose.
 */
export function endDay(garden) {
  if (garden.over) return;
  garden.night = true;
  garden.nightCount += 1;
  for (const plot of garden.plots) {
    if (plot.justHarvested > 0) plot.justHarvested -= 1;
    if (plot.cropId && plot.moisture > MOISTURE_DRY && plot.stage < STAGE_READY) {
      plot.growth += 1;
      if (lovesToday(garden, plot.cropId)) plot.growth += 1;
      const crop = cropById(plot.cropId);
      plot.stage = Math.min(STAGE_READY, Math.floor((plot.growth / crop.days) * STAGE_READY));
      if (plot.stage === STAGE_READY) plot.growth = crop.days;
    }
    if (plot.moisture > MOISTURE_DRY) plot.moisture -= 1;
  }
  if (garden.day >= TOTAL_DAYS) {
    garden.over = true;
    garden.won = garden.earned >= GOAL_COINS;
    pushFeed(garden, garden.won
      ? `Day ${TOTAL_DAYS} done — ${garden.earned} coins! GOAL REACHED!`
      : `Day ${TOTAL_DAYS} done — ${garden.earned} of ${GOAL_COINS} coins.`);
    return;
  }
  garden.day += 1;
  garden.seasonIndex += 1;
  garden.weather = rollWeather(garden);
  if (garden.weather.id === 'rain') {
    for (const plot of garden.plots) plot.moisture = MOISTURE_WET;
    pushFeed(garden, `Day ${garden.day} — ${seasonName(garden)} dawns, RAIN waters every bed!`);
  } else {
    pushFeed(garden, `Day ${garden.day} — ${seasonName(garden)} dawns (${garden.weather.name.toLowerCase()})`);
  }
}

/** Coins still needed to reach the goal. */
export function coinsToGoal(garden) {
  return Math.max(0, GOAL_COINS - garden.earned);
}

/** How many beds hold a READY crop right now. */
export function readyCount(garden) {
  return garden.plots.filter((plot) => plot.cropId && plot.stage === STAGE_READY).length;
}

/** How many beds hold any crop at all. */
export function plantedCount(garden) {
  return garden.plots.filter((plot) => plot.cropId).length;
}
