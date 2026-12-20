'use strict';

const { defineApp } = require('@strapi/strapi');
const setPermissions = require('./bootstrap/permissions');
const seed = require('./bootstrap/seed');

module.exports = defineApp({
  register(/*{ strapi }*/) {},

  async bootstrap({ strapi }) {
    await setPermissions(strapi);
    await seed(strapi);
  },
});
