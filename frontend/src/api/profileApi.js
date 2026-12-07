import axiosClient from './axiosClient.js';

export const getMyProfileApi = async () => {
  const { data } = await axiosClient.get('/profile/me');
  return data;
};

export const saveMyProfileApi = async (payload) => {
  const { data } = await axiosClient.put('/profile/me', payload);
  return data;
};
