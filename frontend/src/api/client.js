const BASE_PATH = '/api';

export const TOKEN_KEY = 'icebreaker_token';
export const USER_KEY = 'icebreaker_user';

export class ApiError extends Error {
  constructor(status, message, detail) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }
}

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function messageFromBody(body, fallback) {
  if (!body) return fallback;
  if (typeof body.detail === 'string') return body.detail;
  if (Array.isArray(body.detail) && body.detail.length > 0) {
    const first = body.detail[0];
    if (typeof first === 'string') return first;
    if (first && typeof first.msg === 'string') {
      const location = Array.isArray(first.loc)
        ? first.loc.filter((part) => part !== 'body').join('.')
        : '';
      return location ? `${location}: ${first.msg}` : first.msg;
    }
  }
  if (typeof body.message === 'string') return body.message;
  return fallback;
}

export async function api(path, { method = 'GET', body, auth = true, signal } = {}) {
  const headers = { Accept: 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const response = await fetch(`${BASE_PATH}${path}`, {
    method,
    headers,
    signal,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) return null;

  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && auth) {
      window.dispatchEvent(new CustomEvent('icebreaker:unauthorized'));
    }
    throw new ApiError(
      response.status,
      messageFromBody(payload, `Request failed (${response.status})`),
      payload?.detail ?? payload,
    );
  }

  return payload;
}
