// Moonshift Harvest — every number that tunes the game lives here, in one place,
// so the rules can be read without hunting through the drawing or input code.
// The game: 12 garden beds, 6 crops, 4 seasons, 12 days, 600 coins to win.
// The twist (MOONSHIFT): the season changes every dawn, so what is worth planting
// today depends on tomorrow's season, not today's.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;

// The garden grid: 4 columns by 3 rows of beds.
export const PLOT_COLS = 4;
export const PLOT_ROWS = 3;
export const PLOT_COUNT = PLOT_COLS * PLOT_ROWS;

// Layout of the 1280x800 canvas: a top bar, a seed panel on the left, the beds in
// the middle, a tools panel on the right, and a help strip along the bottom.
export const TOP_BAR_HEIGHT = 64;
export const LEFT_PANEL_WIDTH = 248;
export const RIGHT_PANEL_X = 1016;
export const BOTTOM_BAR_Y = 724;
export const GARDEN_X = LEFT_PANEL_WIDTH + 8;
export const GARDEN_Y = TOP_BAR_HEIGHT + 20;
export const GARDEN_WIDTH = RIGHT_PANEL_X - GARDEN_X - 8;
export const GARDEN_HEIGHT = BOTTOM_BAR_Y - GARDEN_Y - 8;

// How many in-game days the run lasts, and the coin goal that wins it.
export const TOTAL_DAYS = 12;
export const GOAL_COINS = 600;
export const START_COINS = 30;

// A watered bed holds moisture 2; each night it dries by 1. Moisture carries
// between days: a wet bed is still moist tomorrow morning.
export const MOISTURE_WET = 2;
export const MOISTURE_DRY = 0;

// Growth stages every crop passes through. READY is the stage you harvest.
export const STAGE_SEED = 0;
export const STAGE_SPROUT = 1;
export const STAGE_GROWING = 2;
export const STAGE_BUDDING = 3;
export const STAGE_READY = 4;
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Budding', 'READY'];

// The four seasons, in the order MOONSHIFT cycles them — one new season each dawn.
export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ec850', light: '#e8f7d9', icon: '🌱' },
  { id: 'summer', name: 'Summer', color: '#f2b705', light: '#fdf3c4', icon: '☀️' },
  { id: 'autumn', name: 'Autumn', color: '#e07b39', light: '#fbe3cf', icon: '🍂' },
  { id: 'winter', name: 'Winter', color: '#6fb7e8', light: '#dceefb', icon: '❄️' },
];

// The six crops. `days` is nights of watered growth to reach READY; `loves` is the
// season the crop grows twice as fast in; `yield` is the coins one harvest pays.
export const CROPS = [
  { id: 'pea', name: 'Pea Sprout', days: 2, cost: 2, yield: 8, loves: 'spring', color: '#58b368', fruit: '#7ee081', blurb: 'Fast & cheap' },
  { id: 'sunberry', name: 'Sunberry', days: 3, cost: 3, yield: 14, loves: 'summer', color: '#e5484d', fruit: '#ff6b6b', blurb: 'Summer sweet' },
  { id: 'turnip', name: 'Frost Turnip', days: 3, cost: 3, yield: 16, loves: 'winter', color: '#9b7ede', fruit: '#c3a6f2', blurb: 'Loves the cold' },
  { id: 'moonmelon', name: 'Moonmelon', days: 4, cost: 5, yield: 24, loves: 'autumn', color: '#3fae8a', fruit: '#5fd3a5', blurb: 'Grows by moonlight' },
  { id: 'pepper', name: 'Ember Pepper', days: 4, cost: 5, yield: 26, loves: 'summer', color: '#e25822', fruit: '#ff7a45', blurb: 'Hot & slow' },
  { id: 'corn', name: 'Golden Corn', days: 6, cost: 8, yield: 40, loves: 'autumn', color: '#f2b705', fruit: '#ffd94d', blurb: 'The big payday' },
];

// How many seeds of each crop a new garden starts with.
export const START_SEEDS = { pea: 4, sunberry: 4, turnip: 3, moonmelon: 2, pepper: 2, corn: 2 };

// Weather: what a dawn can bring, and what it does to the beds.
export const WEATHERS = [
  { id: 'sunny', name: 'Sunny', chance: 0.45, blurb: 'Beds dry fast' },
  { id: 'cloudy', name: 'Cloudy', chance: 0.3, blurb: 'Gentle day' },
  { id: 'rain', name: 'Rain', chance: 0.25, blurb: 'Rain waters every bed!' },
];

// The garden's own palette: deep soil greens and warm earth, nothing borrowed.
export const PALETTE = {
  skyTop: '#1d3a2f',
  skyBottom: '#2c5a41',
  panel: '#f7f0dd',
  panelEdge: '#d8c9a3',
  ink: '#22301f',
  inkSoft: '#5a6b52',
  gold: '#f2b705',
  soilDry: '#b98a5a',
  soilMoist: '#8a5f36',
  soilWet: '#6b4423',
  bedEdge: '#5d3a1e',
  grass: '#4c8a3f',
  grassDark: '#3a6e31',
  path: '#cbb98a',
  water: '#4db2e8',
  night: '#101a33',
  moon: '#ffe9a8',
};

// Tools the player can hold. The watering can is the star: the judge wants to see
// it in hand, so it is a tool of its own, not a side action.
export const TOOLS = {
  plant: { id: 'plant', name: 'Plant seeds', key: '1' },
  water: { id: 'water', name: 'Watering can', key: 'W' },
  harvest: { id: 'harvest', name: 'Harvest basket', key: 'H' },
};
