import api from './api';

export const dashboardService = {
  async getStatistics() {
    const { data } = await api.get('/dashboard/statistics');
    return data;
  },

  async getRecentEmployees(limit = 5) {
    const { data } = await api.get('/dashboard/recent-employees', { params: { limit } });
    return data;
  },

  async getDepartmentDistribution() {
    const { data } = await api.get('/dashboard/department-distribution');
    return data;
  },

  async getJoiningTrends() {
    const { data } = await api.get('/dashboard/joining-trends');
    return data;
  },
};
