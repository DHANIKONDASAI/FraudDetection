import api from './api';
import { AdminDashboardStats, User, ScamPattern } from '../types';

export const adminService = {
  async getDashboardStats(): Promise<AdminDashboardStats> {
    const response = await api.get<AdminDashboardStats>('/admin/dashboard');
    return response.data;
  },

  async getAllUsers(): Promise<User[]> {
    const response = await api.get<User[]>('/admin/users');
    return response.data;
  },

  async deleteUser(id: number): Promise<void> {
    await api.delete(`/admin/users/${id}`);
  },

  async getAllScamPatterns(): Promise<ScamPattern[]> {
    const response = await api.get<ScamPattern[]>('/admin/patterns');
    return response.data;
  },

  async createScamPattern(pattern: Omit<ScamPattern, 'id' | 'createdAt'>): Promise<ScamPattern> {
    const response = await api.post<ScamPattern>('/admin/patterns', pattern);
    return response.data;
  },

  async updateScamPattern(id: number, pattern: Omit<ScamPattern, 'id' | 'createdAt'>): Promise<ScamPattern> {
    const response = await api.put<ScamPattern>(`/admin/patterns/${id}`, pattern);
    return response.data;
  },

  async deleteScamPattern(id: number): Promise<void> {
    await api.delete(`/admin/patterns/${id}`);
  }
};
