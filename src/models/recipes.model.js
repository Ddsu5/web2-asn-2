const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const FILE = path.join(__dirname, '..', '..', 'data', 'recipes.json');

const DIFFICULTIES = ['easy', 'medium', 'hard'];
const FIELDS = ['name', 'cuisine', 'difficulty', 'cookingTime'];

const isNonEmptyString = (v) => typeof v === 'string' && v.trim() !== '';

const rules = {
  name: (v) => (isNonEmptyString(v) ? null : 'name must be a non-empty string'),
  cuisine: (v) => (isNonEmptyString(v) ? null : 'cuisine must be a non-empty string'),
  difficulty: (v) =>
    DIFFICULTIES.includes(v) ? null : `difficulty must be one of: ${DIFFICULTIES.join(', ')}`,
  cookingTime: (v) =>
    Number.isInteger(v) && v > 0 ? null : 'cookingTime must be an integer greater than 0',
};

function validate(body, { partial = false } = {}) {
  const errors = [];
  const data = {};

  for (const field of FIELDS) {
    if (!Object.hasOwn(body, field)) {
      if (!partial) errors.push(`${field} is required`);
      continue;
    }
    const error = rules[field](body[field]);
    if (error) errors.push(error);
    else data[field] = body[field];
  }

  return { errors, data };
}

async function readAll() {
  try {
    return JSON.parse(await fs.readFile(FILE, 'utf-8'));
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.mkdir(path.dirname(FILE), { recursive: true });
      await writeAll([]);
      return [];
    }
    throw err;
  }
}

async function writeAll(recipes) {
  await fs.writeFile(FILE, JSON.stringify(recipes, null, 2));
}

async function findAll({ difficulty } = {}) {
  const recipes = await readAll();
  if (difficulty === undefined) return recipes;
  return recipes.filter((r) => r.difficulty.toLowerCase() === String(difficulty).toLowerCase());
}

async function findById(id) {
  const recipes = await readAll();
  return recipes.find((r) => r.id === id) || null;
}

async function create(data) {
  const now = new Date().toISOString();
  const recipe = { id: crypto.randomUUID(), ...data, createdAt: now, updatedAt: now };
  const recipes = await readAll();
  recipes.push(recipe);
  await writeAll(recipes);
  return recipe;
}

async function replace(id, data) {
  const recipes = await readAll();
  const index = recipes.findIndex((r) => r.id === id);
  if (index === -1) return null;

  recipes[index] = {
    id,
    ...data,
    createdAt: recipes[index].createdAt,
    updatedAt: new Date().toISOString(),
  };
  await writeAll(recipes);
  return recipes[index];
}

async function update(id, data) {
  const recipes = await readAll();
  const index = recipes.findIndex((r) => r.id === id);
  if (index === -1) return null;

  recipes[index] = { ...recipes[index], ...data, updatedAt: new Date().toISOString() };
  await writeAll(recipes);
  return recipes[index];
}

async function remove(id) {
  const recipes = await readAll();
  const index = recipes.findIndex((r) => r.id === id);
  if (index === -1) return false;

  recipes.splice(index, 1);
  await writeAll(recipes);
  return true;
}

module.exports = { validate, findAll, findById, create, replace, update, remove };