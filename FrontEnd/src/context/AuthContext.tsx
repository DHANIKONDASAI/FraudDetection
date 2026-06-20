/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useState, ReactNode } from 'react';
import { AuthResponse } from '../types';
import { authService } from '../services/authService';

interface AuthContextType {
  token: string | null;
  username: string | null;
  email: string | null;
  role: 'USER' | 'ADMIN' | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string, role?: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [username, setUsername] = useState<string | null>(localStorage.getItem('username'));
  const [email, setEmail] = useState<string | null>(localStorage.getItem('email'));
  const [role, setRole] = useState<'USER' | 'ADMIN' | null>(
    localStorage.getItem('role') as 'USER' | 'ADMIN' | null
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);


  const handleAuthSuccess = (data: AuthResponse) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('username', data.username);
    localStorage.setItem('email', data.email);
    localStorage.setItem('role', data.role);

    setToken(data.token);
    setUsername(data.username);
    setEmail(data.email);
    setRole(data.role);
  };

  const login = async (usernameInput: string, passwordInput: string) => {
    setIsLoading(true);
    try {
      const data = await authService.login(usernameInput, passwordInput);
      handleAuthSuccess(data);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (usernameInput: string, emailInput: string, passwordInput: string, roleInput = 'USER') => {
    setIsLoading(true);
    try {
      const data = await authService.register(usernameInput, emailInput, passwordInput, roleInput);
      handleAuthSuccess(data);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('email');
    localStorage.removeItem('role');

    setToken(null);
    setUsername(null);
    setEmail(null);
    setRole(null);
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider
      value={{
        token,
        username,
        email,
        role,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
