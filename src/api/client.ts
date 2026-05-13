import axios from 'axios';

const client = axios.create({ baseURL: '/api' });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(err);
  }
);

export interface CycleData {
  id: string;
  userId: string;
  startDate: string;
  endDate?: string;
  flow: 'light' | 'medium' | 'heavy';
  notes?: string;
  createdAt: string;
}

export interface FriendData {
  id: string;
  username: string;
  email: string;
}

export interface FriendFeedEntry extends CycleData {
  user: { id: string; username: string } | null;
}

export interface FriendRequest {
  id: string;
  requesterId: string;
  addresseeId: string;
  status: 'pending' | 'accepted';
  requester?: { id: string; username: string };
}

export const api = {
  register: (data: { username: string; email: string; password: string }) =>
    client.post('/auth/register', data).then(r => r.data),
  login: (data: { email: string; password: string }) =>
    client.post('/auth/login', data).then(r => r.data),

  getCycles: () => client.get('/cycles').then(r => r.data as CycleData[]),
  addCycle: (data: { startDate: string; flow: string; endDate?: string; notes?: string }) =>
    client.post('/cycles', data).then(r => r.data as CycleData),
  updateCycle: (id: string, data: Partial<CycleData>) =>
    client.put(`/cycles/${id}`, data).then(r => r.data as CycleData),
  deleteCycle: (id: string) =>
    client.delete(`/cycles/${id}`).then(r => r.data),

  getFriends: () => client.get('/friends').then(r => r.data as FriendData[]),
  getFeed: () => client.get('/friends/feed').then(r => r.data as FriendFeedEntry[]),
  sendRequest: (username: string) =>
    client.post('/friends/request', { username }).then(r => r.data),
  getRequests: () => client.get('/friends/requests').then(r => r.data as FriendRequest[]),
  acceptRequest: (id: string) =>
    client.post(`/friends/accept/${id}`).then(r => r.data),
};
