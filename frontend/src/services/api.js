import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

let cachedCsrfToken = null;
let unauthorizedHandler = null;

export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

function readCookie(name) {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[2]) : null;
}

export async function ensureCsrfToken(forceRefresh = false) {
  const cookieToken = readCookie('XSRF-TOKEN');
  if (!forceRefresh && (cookieToken || cachedCsrfToken)) {
    cachedCsrfToken = cookieToken || cachedCsrfToken;
    return cachedCsrfToken;
  }
  const response = await axios.get(`${API_BASE_URL}/auth/csrf`, { withCredentials: true });
  cachedCsrfToken = response.data?.token || readCookie('XSRF-TOKEN');
  return cachedCsrfToken;
}

api.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();
  const isMutating = ['post', 'put', 'patch', 'delete'].includes(method);

  if (isMutating) {
    let token = readCookie('XSRF-TOKEN') || cachedCsrfToken;
    if (!token) {
      try {
        token = await ensureCsrfToken();
      } catch {
        // Proceed; server will respond clearly if CSRF cannot be loaded
      }
    }
    if (token) {
      config.headers['X-XSRF-TOKEN'] = token;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    const isAuthCheck = url.includes('/auth/me') || url.includes('/auth/login');

    if (status === 401 && !isAuthCheck && typeof unauthorizedHandler === 'function') {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

export default api;
