'use strict';

const { factories } = require('@strapi/strapi');

// Kategorier och taggar är bara läsbara via API:t, de hanteras i admin-panelen.
module.exports = factories.createCoreRouter('api::tag.tag', {
  only: ['find', 'findOne'],
});
