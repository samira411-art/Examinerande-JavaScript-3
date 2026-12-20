import { request } from './client';

export const authApi = {
  login: (identifier, password) =>
    request('/auth/local', { method: 'POST', auth: false, body: { identifier, password } }),
  register: (username, email, password) =>
    request('/auth/local/register', { method: 'POST', auth: false, body: { username, email, password } }),
  me: () => request('/users/me'),
};
