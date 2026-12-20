'use strict';

const setPermissions = require('./bootstrap/permissions');
const seed = require('./bootstrap/seed');

module.exports = {
  register(/* { strapi } */) {},

  async bootstrap({ strapi }) {
    await setPermissions(strapi);
    await seed(strapi);
  },
};
