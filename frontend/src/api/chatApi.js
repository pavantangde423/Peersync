import axiosClient from './axiosClient.js';

export const getConversationsApi = async () => {
  const { data } = await axiosClient.get('/chat/conversations');
  return data;
};

export const getMessagesApi = async (partnerId) => {
  const { data } = await axiosClient.get(`/chat/messages/${partnerId}`);
  return data;
};

export const sendMessageApi = async (partnerId, content) => {
  const { data } = await axiosClient.post(`/chat/messages/${partnerId}`, {
    content
  });
  return data;
};
