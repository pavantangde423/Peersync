import axiosClient from './axiosClient.js';

export const getMatchesApi = async () => {
  const { data } = await axiosClient.get('/matches');
  return data;
};
