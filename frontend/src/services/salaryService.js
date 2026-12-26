import api from './api';

export const salaryService = {
  async getStatistics() {
    const { data } = await api.get('/salaries/statistics');
    return data;
  },

  async getDepartmentWise() {
    const { data } = await api.get('/salaries/department-wise');
    return data;
  },

  async getEmployeeSalaries(departmentId) {
    const params = departmentId ? { departmentId } : {};
    const { data } = await api.get('/salaries/employees', { params });
    return data;
  },
};
