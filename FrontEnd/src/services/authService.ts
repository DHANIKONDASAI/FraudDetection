import api from './api';
import { AuthResponse } from '../types';

export const authService = {
  async login(username: string, password: string): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', { username, password });
    return response.data;
  },

  async register(username: string, email: string, password: string, role: string = 'USER'): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/register', { username, email, password, role });
    return response.data;
  },

  async forgotPassword(email: string): Promise<string> {
    // Simulated forgot password workflow
    await new Promise((resolve) => setTimeout(resolve, 800));
    return `A password reset link has been dispatched to ${email}. Please check your spam folder if not received in 5 minutes.`;
  }
};
