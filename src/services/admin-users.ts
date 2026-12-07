import api from './api';

export interface User {
  username: string;
  role: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
}

export type UsersResponse = PaginatedResponse<User>;

export async function login(username: string, password: string) {
  const role = 'admin';
  return api.post('/users/login', { username, password, role });
}

export async function getUser(username: string) {
  const response = await api.get(`/users/${username}`);
  return response.data;
}

export interface GetUsersParams {
  page?: number;
  pageSize?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

export async function getUsers(params?: GetUsersParams): Promise<UsersResponse> {
  const response = await api.get<UsersResponse>('/users', { params });
  return response.data;
}

export async function createUser(data: { username: string; password: string; role: string }) {
  return api.post<User>('/users', data);
}

export async function updateUser(username: string, data: Partial<User> & { password?: string }) {
  return api.put<User>(`/users/${username}`, data);
}

export async function deleteUser(username: string) {
  return api.delete(`/users/${username}`);
}
