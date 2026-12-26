import api from './api';

export const employeeService = {
  async list(params = {}) {
    const cleaned = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    );
    const { data } = await api.get('/employees', { params: cleaned });
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/employees/${id}`);
    return data;
  },

  async create(payload) {
    const { data } = await api.post('/employees', payload);
    return data;
  },

  async update(id, payload) {
    const { data } = await api.put(`/employees/${id}`, payload);
    return data;
  },

  async remove(id) {
    const { data } = await api.delete(`/employees/${id}`);
    return data;
  },

  async exportCsv(params = {}) {
    const cleaned = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    );
    const response = await api.get('/employees/export', {
      params: cleaned,
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([response.data], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'emptrack-employees.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
