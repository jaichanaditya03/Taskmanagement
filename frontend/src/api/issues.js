import api from './axios';

export const getAllIssues = async () => {
  return api.get('/issues');
};
