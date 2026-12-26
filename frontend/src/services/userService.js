import api from './api';

export const userService = {
  async createEmployeeAccount(employeeId, password) {
    const { data } = await api.post('/admin/users', { employeeId, password });
    return data;
  },

  async updateStatus(userId, enabled) {
    const { data } = await api.patch(`/admin/users/${userId}/status`, { enabled });
    return data;
  },

  async list() {
    const { data } = await api.get('/admin/users');
    return data;
  },
};
