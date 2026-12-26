import api from './api';

export const profileService = {
  async getMyProfile() {
    const { data } = await api.get('/profile/me');
    return data;
  },

  async updateMyPhone(phoneNumber) {
    const { data } = await api.put('/profile/me/phone', { phoneNumber });
    return data;
  },

  async getMySalary() {
    const { data } = await api.get('/profile/me/salary');
    return data;
  },
};
