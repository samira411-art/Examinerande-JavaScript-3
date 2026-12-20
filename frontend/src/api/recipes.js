import { request } from './client';

export const recipesApi = {
  list: (filters) => request('/recipes', { query: filters }),
  get: (documentId) => request(`/recipes/${documentId}`).then((r) => r.data),
  mine: () => request('/recipes/mine').then((r) => r.data),
  create: (data) => request('/recipes', { method: 'POST', body: { data } }).then((r) => r.data),
  update: (documentId, data) =>
    request(`/recipes/${documentId}`, { method: 'PUT', body: { data } }).then((r) => r.data),
  remove: (documentId) => request(`/recipes/${documentId}`, { method: 'DELETE' }),

  // Custom endpoints
  mostCommented: (limit = 5) =>
    request('/recipes/most-commented', { query: { limit } }).then((r) => r.data),
  random: (filters) => request('/recipes/random', { query: filters }).then((r) => r.data),
  stats: () => request('/recipes/stats').then((r) => r.data),
};

export const categoriesApi = {
  list: () => request('/categories', { query: { sort: 'name:asc' } }).then((r) => r.data),
};

export const tagsApi = {
  list: () => request('/tags', { query: { sort: 'name:asc' } }).then((r) => r.data),
};

export const commentsApi = {
  create: (recipe, content) =>
    request('/comments', { method: 'POST', body: { data: { recipe, content } } }).then((r) => r.data),
  update: (documentId, content) =>
    request(`/comments/${documentId}`, { method: 'PUT', body: { data: { content } } }).then((r) => r.data),
  remove: (documentId) => request(`/comments/${documentId}`, { method: 'DELETE' }),
};
