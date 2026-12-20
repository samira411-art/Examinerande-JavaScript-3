'use strict';

const { factories } = require('@strapi/strapi');

const UID = 'api::comment.comment';

const publicComment = (c) => ({
  id: c.id,
  documentId: c.documentId,
  content: c.content,
  createdAt: c.createdAt,
  updatedAt: c.updatedAt,
  author: c.author ? { id: c.author.id, username: c.author.username } : null,
});

const findWithAuthor = (strapi, documentId) =>
  strapi.documents(UID).findOne({
    documentId,
    populate: { author: { fields: ['username'] } },
  });

const validateContent = (content) => {
  if (typeof content !== 'string' || content.trim().length < 2) {
    return 'Kommentaren måste vara minst 2 tecken.';
  }
  if (content.length > 1000) return 'Kommentaren får vara högst 1000 tecken.';
  return null;
};

module.exports = factories.createCoreController(UID, ({ strapi }) => ({
  // POST /api/comments  { data: { content, recipe: "<documentId>" } }
  async create(ctx) {
    const user = ctx.state.user;
    const body = ctx.request.body?.data || {};

    const error = validateContent(body.content);
    if (error) return ctx.badRequest(error);

    const recipe = body.recipe
      ? await strapi.documents('api::recipe.recipe').findOne({ documentId: String(body.recipe) })
      : null;
    if (!recipe) return ctx.badRequest('Receptet finns inte.');

    const created = await strapi.documents(UID).create({
      data: { content: body.content.trim(), recipe: recipe.documentId, author: user.documentId },
    });

    ctx.status = 201;
    ctx.body = { data: publicComment(await findWithAuthor(strapi, created.documentId)) };
  },

  // PUT /api/comments/:id  
  async update(ctx) {
    const user = ctx.state.user;
    const existing = await findWithAuthor(strapi, ctx.params.id);
    if (!existing) return ctx.notFound('Kommentaren hittades inte.');
    if (existing.author?.id !== user.id) {
      return ctx.forbidden('Du kan bara ändra dina egna kommentarer.');
    }

    const content = ctx.request.body?.data?.content;
    const error = validateContent(content);
    if (error) return ctx.badRequest(error);

    await strapi.documents(UID).update({
      documentId: ctx.params.id,
      data: { content: content.trim() },
    });
    ctx.body = { data: publicComment(await findWithAuthor(strapi, ctx.params.id)) };
  },

  // DELETE /api/comments/:id 
  async delete(ctx) {
    const user = ctx.state.user;
    const existing = await findWithAuthor(strapi, ctx.params.id);
    if (!existing) return ctx.notFound('Kommentaren hittades inte.');
    if (existing.author?.id !== user.id) {
      return ctx.forbidden('Du kan bara ta bort dina egna kommentarer.');
    }
    await strapi.documents(UID).delete({ documentId: ctx.params.id });
    ctx.status = 204;
    ctx.body = null;
  },
}));
