const Recipe = require('../models/recipes.model');

function validate({ partial = false } = {}) {
  return (req, res, next) => {
    const body = req.body;

    if (body === null || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({
        error: {
          status: 400,
          message: 'Validation failed',
          details: ['request body must be a JSON object'],
        },
      });
    }

    const { errors, data } = Recipe.validate(body, { partial });
    if (errors.length) {
      return res.status(400).json({
        error: { status: 400, message: 'Validation failed', details: errors },
      });
    }

    req.validatedBody = data;
    next();
  };
}

module.exports = validate;