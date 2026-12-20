'use strict';

const { factories } = require('@strapi/strapi');

const UID = 'api::recipe.recipe';

const LIST_POPULATE = {
  category: { fields: ['name', 'slug'] },
  tags: { fields: ['name'] },
  author: { fields: ['username'] },
  comments: { fields: ['id'] },
};

const DETAIL_POPULATE = {
  category: { fields: ['name', 'slug'] },
  tags: { fields: ['name'] },
  author: { fields: ['username'] },
  comments: {
    fields: ['content', 'createdAt', 'updatedAt'],
    sort: ['createdAt:asc'],
    populate: { author: { fields: ['username'] } },
  },
};

const SORTS = {
  newest: ['createdAt:desc'],
  oldest: ['createdAt:asc'],
  quickest: ['cookingTime:asc'],
  title: ['title:asc'],
};

const publicAuthor = (author) =>
  author ? { id: author.id, documentId: author.documentId, username: author.username } : null;

// Gör om ett recept från databasen till det format som API:t skickar ut.
const toPublic = (recipe, { withComments = false } = {}) => {
  if (!recipe) return null;
  const { comments = [], author, ...rest } = recipe;
  const result = {
    ...rest,
    author: publicAuthor(author),
    commentCount: comments.length,
  };
  if (withComments) {
    result.comments = comments.map((c) => ({ ...c, author: publicAuthor(c.author) }));
  }
  return result;
};

const buildFilters = (query = {}) => {
  const filters = {};
  const and = [];

  if (query.q && String(query.q).trim()) {
    const q = String(query.q).trim();
    and.push({
      $or: [
        { title: { $containsi: q } },
        { description: { $containsi: q } },
        { ingredients: { $containsi: q } },
      ],
    });
  }
  if (query.category) and.push({ category: { slug: { $eq: String(query.category) } } });
  if (query.tag) and.push({ tags: { name: { $eqi: String(query.tag) } } });
  if (['easy', 'medium', 'hard'].includes(query.difficulty)) {
    and.push({ difficulty: { $eq: query.difficulty } });
  }
  const maxTime = parseInt(query.maxTime, 10);
  if (Number.isInteger(maxTime) && maxTime > 0) and.push({ cookingTime: { $lte: maxTime } });
  if (query.author) and.push({ author: { id: { $eq: Number(query.author) } } });

  if (and.length) filters.$and = and;
  return filters;
};

const clampInt = (value, fallback, min, max) => {
  const n = parseInt(value, 10);
  if (!Number.isInteger(n)) return fallback;
  return Math.min(Math.max(n, min), max);
};

module.exports = factories.createCoreService(UID, ({ strapi }) => ({
  toPublic,
  buildFilters,

  async search(query = {}) {
    const page = clampInt(query.page, 1, 1, 10000);
    const pageSize = clampInt(query.pageSize, 12, 1, 50);
    const filters = buildFilters(query);

    const [results, total] = await Promise.all([
      strapi.documents(UID).findMany({
        filters,
        sort: SORTS[query.sort] || SORTS.newest,
        populate: LIST_POPULATE,
        start: (page - 1) * pageSize,
        limit: pageSize,
      }),
      strapi.documents(UID).count({ filters }),
    ]);

    return {
      data: results.map((r) => toPublic(r)),
      meta: {
        pagination: { page, pageSize, pageCount: Math.ceil(total / pageSize), total },
      },
    };
  },

  async findPublicOne(documentId) {
    const recipe = await strapi.documents(UID).findOne({ documentId, populate: DETAIL_POPULATE });
    return toPublic(recipe, { withComments: true });
  },

  async findOwner(documentId) {
    const recipe = await strapi.documents(UID).findOne({
      documentId,
      fields: ['id'],
      populate: { author: { fields: ['id'] } },
    });
    if (!recipe) return { exists: false, ownerId: null };
    return { exists: true, ownerId: recipe.author ? recipe.author.id : null };
  },

  async mostCommented(limit = 5) {
    const all = await strapi.documents(UID).findMany({ populate: LIST_POPULATE });
    return all
      .map((r) => toPublic(r))
      .filter((r) => r.commentCount > 0)
      .sort((a, b) => b.commentCount - a.commentCount || a.title.localeCompare(b.title, 'sv'))
      .slice(0, limit);
  },

  async random(query = {}) {
    const filters = buildFilters(query);
    const total = await strapi.documents(UID).count({ filters });
    if (total === 0) return null;
    const offset = Math.floor(Math.random() * total);
    const [recipe] = await strapi.documents(UID).findMany({
      filters,
      populate: LIST_POPULATE,
      start: offset,
      limit: 1,
    });
    return toPublic(recipe);
  },

  async stats() {
    const recipes = await strapi.documents(UID).findMany({
      fields: ['cookingTime', 'difficulty'],
      populate: { category: { fields: ['name', 'slug'] }, comments: { fields: ['id'] } },
    });

    const byCategory = new Map();
    for (const r of recipes) {
      const key = r.category ? r.category.slug : 'okategoriserat';
      if (!byCategory.has(key)) {
        byCategory.set(key, {
          slug: key,
          name: r.category ? r.category.name : 'Okategoriserat',
          recipeCount: 0,
          totalTime: 0,
          commentCount: 0,
        });
      }
      const c = byCategory.get(key);
      c.recipeCount += 1;
      c.totalTime += r.cookingTime || 0;
      c.commentCount += r.comments.length;
    }

    const categories = [...byCategory.values()]
      .map(({ totalTime, ...c }) => ({
        ...c,
        averageCookingTime: c.recipeCount ? Math.round(totalTime / c.recipeCount) : 0,
      }))
      .sort((a, b) => b.recipeCount - a.recipeCount);

    const totalTime = recipes.reduce((sum, r) => sum + (r.cookingTime || 0), 0);
    const byDifficulty = { easy: 0, medium: 0, hard: 0 };
    recipes.forEach((r) => {
      if (byDifficulty[r.difficulty] !== undefined) byDifficulty[r.difficulty] += 1;
    });

    return {
      totalRecipes: recipes.length,
      totalComments: categories.reduce((s, c) => s + c.commentCount, 0),
      averageCookingTime: recipes.length ? Math.round(totalTime / recipes.length) : 0,
      byDifficulty,
      categories,
    };
  },
}));
