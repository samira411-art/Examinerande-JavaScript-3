'use strict';

module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/recipes/most-commented',
      handler: 'recipe.mostCommented',
    },
    {
      method: 'GET',
      path: '/recipes/random',
      handler: 'recipe.random',
    },
    {
      method: 'GET',
      path: '/recipes/stats',
      handler: 'recipe.stats',
    },
    {
      method: 'GET',
      path: '/recipes/mine',
      handler: 'recipe.mine',
    },
  ],
};
