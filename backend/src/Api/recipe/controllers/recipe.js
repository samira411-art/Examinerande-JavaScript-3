'use strict';

const { factories } = require('@strapi/strapi');

const UID = 'api::recipe.recipe';
const EDITABLE_FIELDS = [
  'title',
  'description',
  'ingredients',
  'instructions',
  'cookingTime',
  'servings',
  'difficulty',
];

// Plockar ut bara de fält som användaren får sätta. Författare, id och liknande
// går alltså inte att skicka in från klienten.
const pickEditable = (data = {}) => {
  const result = {};
  for (const key of EDITABLE_FIELDS) {
    if (data[key] !== undefined) result[key] = data[key];
  }
  return result;
};

// Kontrollerar att kategori och taggar finns och gör om dem till relationer.
const resolveRelations = async (strapi, data, ctx) => {
  const relations = {};

  if (data.category !== undefined) {
    if (data.category === null || data.category === '') {
      relations.category = null;
    } else {
      const category = await strapi
        .documents('api::category.category')
        .findOne({ documentId: String(data.category) });
      if (!category) return ctx.badRequest('Kategorin finns inte.');
      relations.category = category.documentId;
    }
  }

  if (data.tags !== undefined) {
    if (!Array.isArray(data.tags)) return ctx.badRequest('tags måste vara en lista.');
    const ids = [...new Set(data.tags.map(String))];
    const found = ids.length
      ? await strapi.documents('api::tag.tag').findMany({ filters: { documentId: { $in: ids } } })
      : [];
    if (found.length !== ids.length) return ctx.badRequest('En eller flera taggar finns inte.');
    relations.tags = ids;
  }

  return relations;
};

module.exports = factories.createCoreController(UID, ({ strapi }) => ({
  // GET /api/recipes  – lista med sök, filter, sortering och paginering.
  async find(ctx) {
    ctx.body = await strapi.service(UID).search(ctx.query);
  },

  // GET /api/recipes/:id  – ett recept med kommentarer.
  async findOne(ctx) {
    const recipe = await strapi.service(UID).findPublicOne(ctx.params.id);
    if (!recipe) return ctx.notFound('Receptet hittades inte.');
    ctx.body = { data: recipe };
  },

  // POST /api/recipes  – kräver inloggning, författaren sätts från JWT.
  async create(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('Du måste vara inloggad.');

    const body = ctx.request.body?.data;
    if (!body || typeof body !== 'object') return ctx.badRequest('Saknar data i anropet.');

    const relations = await resolveRelations(strapi, body, ctx);
    if (ctx.status === 400) return;

    const created = await strapi.documents(UID).create({
      data: { ...pickEditable(body), ...relations, author: user.documentId },
    });

    ctx.status = 201;
    ctx.body = { data: await strapi.service(UID).findPublicOne(created.documentId) };
  },

  // PUT /api/recipes/:id  – bara författaren får ändra.
  async update(ctx) {
    const user = ctx.state.user;
    const { id } = ctx.params;
    const { exists, ownerId } = await strapi.service(UID).findOwner(id);
    if (!exists) return ctx.notFound('Receptet hittades inte.');
    if (ownerId !== user.id) return ctx.forbidden('Du kan bara ändra dina egna recept.');

    const body = ctx.request.body?.data;
    if (!body || typeof body !== 'object') return ctx.badRequest('Saknar data i anropet.');

    const relations = await resolveRelations(strapi, body, ctx);
    if (ctx.status === 400) return;

    await strapi.documents(UID).update({
      documentId: id,
      data: { ...pickEditable(body), ...relations },
    });

    ctx.body = { data: await strapi.service(UID).findPublicOne(id) };
  },

  // DELETE /api/recipes/:id  – bara författaren får ta bort. Kommentarerna tas också bort.
  async delete(ctx) {
    const user = ctx.state.user;
    const { id } = ctx.params;
    const { exists, ownerId } = await strapi.service(UID).findOwner(id);
    if (!exists) return ctx.notFound('Receptet hittades inte.');
    if (ownerId !== user.id) return ctx.forbidden('Du kan bara ta bort dina egna recept.');

    const comments = await strapi.documents('api::comment.comment').findMany({
      filters: { recipe: { documentId: id } },
      fields: ['documentId'],
    });
    for (const c of comments) {
      await strapi.documents('api::comment.comment').delete({ documentId: c.documentId });
    }
    await strapi.documents(UID).delete({ documentId: id });

    ctx.status = 204;
    ctx.body = null;
  },

  // ---------- Custom endpoints ----------

  // GET /api/recipes/most-commented?limit=5
  async mostCommented(ctx) {
    const limit = Math.min(Math.max(parseInt(ctx.query.limit, 10) || 5, 1), 20);
    ctx.body = { data: await strapi.service(UID).mostCommented(limit) };
  },

  // GET /api/recipes/random?category=middag&maxTime=30
  async random(ctx) {
    const recipe = await strapi.service(UID).random(ctx.query);
    if (!recipe) return ctx.notFound('Inga recept matchar filtret.');
    ctx.body = { data: recipe };
  },

  // GET /api/recipes/mine  – inloggad användares egna recept.
  async mine(ctx) {
    const user = ctx.state.user;
    ctx.body = await strapi.service(UID).search({
      ...ctx.query,
      author: user.id,
      pageSize: ctx.query.pageSize || 50,
    });
  },

  // GET /api/recipes/stats  – aggregerad statistik per kategori.
  async stats(ctx) {
    ctx.body = { data: await strapi.service(UID).stats() };
  },
}));
