'use strict';

const { factories } = require('@strapi/strapi');

// Kommentarer läses via receptet (GET /api/recipes/:id), så här behövs bara
// skapa, ändra och ta bort.
module.exports = factories.createCoreRouter('api::comment.comment', {
  only: ['create', 'update', 'delete'],
});
