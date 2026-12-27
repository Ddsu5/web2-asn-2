const Recipe = require('../models/recipes.model');

function sendNotFound(res) {
  res.status(404).json({ error: { status: 404, message: 'Recipe not found' } });
}

async function list(req, res) {
  const recipes = await Recipe.findAll({ difficulty: req.query.difficulty });
  res.json({ count: recipes.length, data: recipes });
}

async function getOne(req, res) {
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) return sendNotFound(res);
  res.json({ data: recipe });
}

async function create(req, res) {
  const recipe = await Recipe.create(req.validatedBody);
  res.status(201).set('Location', `/api/recipes/${recipe.id}`).json({ data: recipe });
}

async function replace(req, res) {
  const recipe = await Recipe.replace(req.params.id, req.validatedBody);
  if (!recipe) return sendNotFound(res);
  res.json({ data: recipe });
}

async function update(req, res) {
  const recipe = await Recipe.update(req.params.id, req.validatedBody);
  if (!recipe) return sendNotFound(res);
  res.json({ data: recipe });
}

async function remove(req, res) {
  const deleted = await Recipe.remove(req.params.id);
  if (!deleted) return sendNotFound(res);
  res.status(204).end();
}

module.exports = { list, getOne, create, replace, update, remove };