import api, { ensureCsrfToken } from './api';

export const authService = {
  async login(email, password) {
    await ensureCsrfToken(true);
    const { data } = await api.post('/auth/login', { email, password });
    return data;
  },

  async logout() {
    await ensureCsrfToken();
    const { data } = await api.post('/auth/logout');
    return data;
  },

  async me() {
    const { data } = await api.get('/auth/me');
    return data;
  },

  async changePassword(payload) {
    const { data } = await api.put('/auth/change-password', payload);
    return data;
  },
};
