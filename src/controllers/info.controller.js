function getInfo(req, res) {
  res.json({
    data: {
      fullName: 'Daniyal Akylbek',
      group: 'SE-2530',
      variant: 3,
      resource: 'recipes',
      endpoints: [
        'GET /',
        'GET /api/recipes',
        'GET /api/recipes/:id',
        'POST /api/recipes',
        'PUT /api/recipes/:id',
        'PATCH /api/recipes/:id',
        'DELETE /api/recipes/:id',
      ],
    },
  });
}

module.exports = { getInfo };