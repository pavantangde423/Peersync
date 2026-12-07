import axiosClient from './axiosClient.js';

export const getMyConnectionsApi = async () => {
  const { data } = await axiosClient.get('/connections');
  return data;
};

export const sendConnectionRequestApi = async (receiverId, note = '') => {
  const { data } = await axiosClient.post('/connections/request', {
    receiverId,
    note
  });
  return data;
};

export const respondToConnectionApi = async (requestId, action) => {
  const { data } = await axiosClient.patch(`/connections/${requestId}/respond`, {
    action
  });
  return data;
};
