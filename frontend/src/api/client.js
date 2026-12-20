// Gemensam fetch-funktion för alla anrop till Strapi.
// Kastar ApiError med ett läsbart felmeddelande på svenska om något går fel.

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:1337').replace(/\/$/, '');

const TOKEN_KEY = 'receptbanken_jwt';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(message, status, details = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details; // fältfel från Strapis validering
  }
}

// Översätter Strapis vanligaste engelska felmeddelanden.
const translate = (message = '', status) => {
  if (message === 'Invalid identifier or password') return 'Fel e-post/användarnamn eller lösenord.';
  if (message === 'Email or Username are already taken') return 'E-postadressen eller användarnamnet är redan registrerat.';
  if (message === 'Email already taken') return 'E-postadressen är redan registrerad.';
  if (message.includes('password must be at least')) return 'Lösenordet måste vara minst 6 tecken.';
  if (message === 'Forbidden') return 'Du har inte behörighet att göra det här.';
  if (message === 'Unauthorized' || status === 401) return 'Du måste logga in igen.';
  if (message === 'Not Found') return 'Det du letade efter finns inte.';
  if (status === 429) return 'För många försök. Vänta en stund och försök igen.';
  return message || 'Något gick fel. Försök igen.';
};

export async function request(path, { method = 'GET', body, auth = true, query } = {}) {
  const url = new URL(`${API_URL}/api${path}`);
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value);
    });
  }

  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = tokenStorage.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Kunde inte nå servern. Är Strapi igång?', 0);
  }

  if (response.status === 204) return null;

  let json = null;
  try {
    json = await response.json();
  } catch {
    // Svaret var inte JSON
  }

  if (!response.ok) {
    const error = json?.error || {};
    if (response.status === 401) window.dispatchEvent(new Event('auth:expired'));
    throw new ApiError(translate(error.message, response.status), response.status, error.details?.errors || []);
  }

  return json;
}
