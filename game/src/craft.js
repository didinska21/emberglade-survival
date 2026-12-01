import { RECIPES } from './config.js';
import { addStructure } from './world.js';
import { distance } from './random.js';

export function createCraftState() { return { open: false, selected: 0, message: '', messageTime: 0 }; }

export function costText(recipe) {
  return Object.entries(recipe.cost).filter(([, amount]) => amount > 0).map(([key, amount]) => `${amount} ${key === 'iron' ? 'ore' : key}`).join(' · ');
}

export function canCraft(player, recipe) {
  return Object.entries(recipe.cost).every(([key, amount]) => (player.inventory[key] ?? 0) >= amount);
}

export function craftItem(player, craftState, recipeIndex, sound = () => {}, world = null) {
  const recipe = RECIPES[recipeIndex];
  if (!recipe) return { ok: false, message: 'No such recipe' };
  craftState.selected = recipeIndex;
  if (recipe.key === 'stew' && (!world || !world.structures.some((structure) => structure.type === 'campfire' && distance(structure, player) < 160))) {
    craftState.message = 'Cook beside a lit campfire'; craftState.messageTime = 2;
    return { ok: false, message: craftState.message };
  }
  if (!canCraft(player, recipe)) { craftState.message = 'Gather the listed materials'; craftState.messageTime = 2; sound('error'); return { ok: false, message: craftState.message }; }
  for (const [key, amount] of Object.entries(recipe.cost)) player.inventory[key] -= amount;
  player.crafts += 1; player.score += 1; player.inventory[recipe.key] = (player.inventory[recipe.key] ?? 0) + 1;
  if (recipe.key === 'axe' || recipe.key === 'pickaxe' || recipe.key === 'bow' || recipe.key === 'spear') player.tools[recipe.key] = true;
  if (recipe.key === 'arrows') player.ammo += 5;
  if (recipe.key === 'torch') player.torchTime = 210;
  if (recipe.key === 'stew') player.stewsCooked += 1;
  craftState.message = `Crafted ${recipe.label}`; craftState.messageTime = 2.2; sound('craft');
  return { ok: true, recipe };
}

export function placeSelected(player, craftState, world, x = player.x + player.facingX * 60, y = player.y + player.facingY * 60, sound = () => {}) {
  const recipe = RECIPES[craftState.selected];
  if (!recipe || !['campfire', 'shelter', 'wall', 'trap'].includes(recipe.key)) return { ok: false, message: 'Select a building recipe' };
  if ((player.inventory[recipe.key] ?? 0) < 1) return { ok: false, message: `Craft ${recipe.label} first` };
  if (distance({ x, y }, world.camp) > 350 || distance(player, { x, y }) > 110) return { ok: false, message: 'Build within the camp clearing' };
  if (world.structures.some((structure) => Math.hypot(structure.x - x, structure.y - y) < 52)) return { ok: false, message: 'Leave room between buildings' };
  const type = recipe.key;
  if (type === 'campfire' && world.structures.some((structure) => structure.type === 'campfire')) return { ok: false, message: 'Campfire already burning' };
  player.inventory[recipe.key] -= 1;
  addStructure(world, type, type === 'campfire' ? world.camp.x : x, type === 'campfire' ? world.camp.y : y);
  craftState.message = `${recipe.label} placed`; craftState.messageTime = 2; sound('build');
  return { ok: true, type };
}

export function eatFood(player, key) {
  if ((player.inventory[key] ?? 0) < 1) return false;
  player.inventory[key] -= 1;
  if (key === 'stew') { player.hunger = Math.min(100, player.hunger + 42); player.health = Math.min(100, player.health + 22); }
  if (key === 'berry') { player.hunger = Math.min(100, player.hunger + 12); player.health = Math.min(100, player.health + 2); }
  if (key === 'salve') player.health = Math.min(100, player.health + 30);
  return true;
}
