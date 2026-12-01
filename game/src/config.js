export const VIEW = { width: 1280, height: 720 };

export const PALETTE = {
  bark: '#241914', barkLight: '#3d271b', ink: '#120e0d', amber: '#e9bd68', ember: '#ff773c', cream: '#f7e5b4', moss: '#6f9b62', pine: '#244c3c', pineDark: '#102d29', water: '#183f4b', stone: '#7d8175', danger: '#e85b4f', shadow: 'rgba(5, 10, 10, .42)', white: '#fff8dc'
};

export const RESOURCES = [
  { key: 'wood', label: 'Wood', short: 'WOD', color: '#ad7348', icon: '▰', node: 'pine' },
  { key: 'stone', label: 'Stone', short: 'STN', color: '#a7aaa0', icon: '◆', node: 'boulder' },
  { key: 'fiber', label: 'Fiber', short: 'FBR', color: '#a6bd64', icon: '≋', node: 'grass' },
  { key: 'berry', label: 'Berry', short: 'BER', color: '#d65c7b', icon: '●', node: 'berry' },
  { key: 'mushroom', label: 'Mushroom', short: 'MUS', color: '#df8d59', icon: '♠', node: 'mushroom' },
  { key: 'flint', label: 'Flint', short: 'FLT', color: '#b7c4c4', icon: '◈', node: 'flint' },
  { key: 'herb', label: 'Herb', short: 'HRB', color: '#85d09a', icon: '✦', node: 'herb' },
  { key: 'hide', label: 'Hide', short: 'HDE', color: '#d0a471', icon: '◇', node: 'hare' },
  { key: 'iron', label: 'Iron Ore', short: 'IRN', color: '#c87863', icon: '⬟', node: 'iron' }
];

const cost = (wood = 0, stone = 0, fiber = 0, berry = 0, mushroom = 0, flint = 0, herb = 0, hide = 0, iron = 0) => ({ wood, stone, fiber, berry, mushroom, flint, herb, hide, iron });

export const RECIPES = [
  { id: 1, key: 'campfire', label: 'Campfire', group: 'BUILD', cost: cost(8, 4, 2), desc: 'light + warmth + cooking', icon: '✹' },
  { id: 2, key: 'shelter', label: 'Wooden Shelter', group: 'BUILD', cost: cost(14, 0, 6, 0, 0, 0, 0, 2), desc: 'sleep through a night', icon: '⌂' },
  { id: 3, key: 'wall', label: 'Stone Wall', group: 'BUILD', cost: cost(3, 12), desc: 'blocks threats', icon: '▥' },
  { id: 4, key: 'torch', label: 'Torch', group: 'GEAR', cost: cost(3, 0, 3, 0, 0, 1), desc: 'portable light', icon: '⚑' },
  { id: 5, key: 'axe', label: 'Wooden Axe', group: 'GEAR', cost: cost(6, 2, 2), desc: 'faster wood gathering', icon: '⟋' },
  { id: 6, key: 'pickaxe', label: 'Stone Pickaxe', group: 'GEAR', cost: cost(5, 5, 2), desc: 'mine iron ore', icon: '⛏' },
  { id: 7, key: 'bow', label: 'Bow', group: 'GEAR', cost: cost(8, 0, 5, 0, 0, 0, 0, 1), desc: 'ranged attack', icon: '⌁' },
  { id: 8, key: 'arrows', label: 'Arrows ×5', group: 'GEAR', cost: cost(2, 0, 1, 0, 0, 2), desc: 'bow ammunition', icon: '➶' },
  { id: 9, key: 'stew', label: 'Berry Stew', group: 'FOOD', cost: cost(0, 0, 0, 5, 2, 0, 1), desc: 'restore hunger + health', icon: '♨' },
  { id: 10, key: 'salve', label: 'Herbal Salve', group: 'FOOD', cost: cost(0, 0, 1, 0, 2, 0, 3), desc: 'heal 30 health', icon: '✚' },
  { id: 11, key: 'spear', label: 'Wooden Spear', group: 'GEAR', cost: cost(7, 2, 0, 0, 0, 1), desc: 'strong melee damage', icon: '➹' },
  { id: 12, key: 'trap', label: 'Spike Trap', group: 'BUILD', cost: cost(5, 4, 0, 0, 0, 0, 0, 0, 1), desc: 'damages threats', icon: '⌃' }
];

export const THREATS = [
  { key: 'wolf', label: 'Glade Wolf', color: '#b8c5bc', speed: 94, damage: 8, hp: 28, radius: 17, behavior: 'fast chaser' },
  { key: 'stalker', label: 'Thorn Stalker', color: '#55744d', speed: 45, damage: 18, hp: 58, radius: 21, behavior: 'camouflaged brute' },
  { key: 'wisp', label: 'Mire Wisp', color: '#77d2c4', speed: 66, damage: 3, hp: 18, radius: 14, behavior: 'flying stamina drain' },
  { key: 'bear', label: 'Ember Bear', color: '#d7623c', speed: 38, damage: 28, hp: 110, radius: 30, behavior: 'rare night boss' }
];

export const SEASONS = [
  { name: 'Springtide', weather: 'rain', sky: '#152d32', ground: '#1d4037', accent: '#72b5a0' },
  { name: 'Highsummer', weather: 'heat', sky: '#46332a', ground: '#3c4a2a', accent: '#e8b15e' },
  { name: 'Emberfall', weather: 'embers', sky: '#391f24', ground: '#483126', accent: '#f07b43' },
  { name: 'Frostbite', weather: 'snow', sky: '#1c2a37', ground: '#30424b', accent: '#b9d8dc' }
];

export const QUESTS = [
  { key: 'wood', label: 'Gather 10 Wood', target: 10 },
  { key: 'campfire', label: 'Build a Campfire', target: 1 },
  { key: 'torch', label: 'Craft a Torch', target: 1 },
  { key: 'night', label: 'Survive Night 1', target: 1 },
  { key: 'stew', label: 'Cook a Berry Stew', target: 1 },
  { key: 'kills', label: 'Slay 3 threats', target: 3 }
];

export const TUNING = {
  worldWidth: 2400, worldHeight: 1800, dayLength: 240, dawnAt: 0, nightAt: 0.64,
  playerSpeed: 155, sprintSpeed: 245, maxHealth: 100, maxHunger: 100, maxStamina: 100,
  gatherRange: 70, attackRange: 92, attackCooldown: 0.42, nodeRespawn: 125, nightSpawnEvery: 8.5,
  cameraEase: 0.12
};

export const resourceKeys = RESOURCES.map((resource) => resource.key);
