'use strict';

const PERMISSIONS = {
  public: [
    'api::recipe.recipe.find',
    'api::recipe.recipe.findOne',
    'api::recipe.recipe.mostCommented',
    'api::recipe.recipe.random',
    'api::recipe.recipe.stats',
    'api::category.category.find',
    'api::category.category.findOne',
    'api::tag.tag.find',
    'api::tag.tag.findOne',
  ],
  authenticated: [
    'api::recipe.recipe.find',
    'api::recipe.recipe.findOne',
    'api::recipe.recipe.mostCommented',
    'api::recipe.recipe.random',
    'api::recipe.recipe.stats',
    'api::recipe.recipe.mine',
    'api::recipe.recipe.create',
    'api::recipe.recipe.update',
    'api::recipe.recipe.delete',
    'api::category.category.find',
    'api::category.category.findOne',
    'api::tag.tag.find',
    'api::tag.tag.findOne',
    'api::comment.comment.create',
    'api::comment.comment.update',
    'api::comment.comment.delete',
    'plugin::users-permissions.user.me',
  ],
};

module.exports = async (strapi) => {
  const roleQuery = strapi.db.query('plugin::users-permissions.role');
  const permissionQuery = strapi.db.query('plugin::users-permissions.permission');

  for (const [type, actions] of Object.entries(PERMISSIONS)) {
    const role = await roleQuery.findOne({ where: { type } });
    if (!role) continue;

    const existing = await permissionQuery.findMany({ where: { role: role.id } });
    const existingActions = new Set(existing.map((p) => p.action));

    for (const action of actions) {
      if (!existingActions.has(action)) {
        await permissionQuery.create({ data: { action, role: role.id } });
      }
    }
  }

  strapi.log.info('[receptbanken] Rättigheter för Public och Authenticated är satta.');
};
