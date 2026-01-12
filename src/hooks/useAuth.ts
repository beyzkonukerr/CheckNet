import React, { useState, useEffect, useContext, createContext, ReactNode } from 'react';
import { logger } from '../utils/logger';
import { setSentryUser, clearSentryUser } from '../utils/sentry';
import { analytics } from '../utils/analytics';

interface User {
  id: string;
  email: string;
  username?: string;
  name?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (email: string, password: string, username?: string) => Promise<void>;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load auth state from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('auth_token');
    const storedUser = localStorage.getItem('auth_user');

    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        
        // Set Sentry user
        setSentryUser(JSON.parse(storedUser));
      } catch (error) {
        logger.error('Failed to load auth state', error as Error);
        // Clear invalid data
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
      }
    }

    setIsLoading(false);
  }, []);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const login = async (email: string, _password: string): Promise<void> => {
    try {
      setIsLoading(true);

      // TODO: Replace with actual API call
      // const response = await apiClient.post('/auth/login', { email, password });
      // const { token: newToken, user: newUser } = response;

      // Mock implementation for now
      const mockToken = 'mock_jwt_token_' + Date.now();
      const mockUser: User = {
        id: '1',
        email,
        username: email.split('@')[0],
      };

      setToken(mockToken);
      setUser(mockUser);

      // Store in localStorage
      localStorage.setItem('auth_token', mockToken);
      localStorage.setItem('auth_user', JSON.stringify(mockUser));

      // Set Sentry user
      setSentryUser(mockUser);

      // Track login
      analytics.trackEvent({
        action: 'login',
        category: 'auth',
        label: email,
      });

      logger.info('User logged in', { email });
    } catch (error) {
      logger.error('Login failed', error as Error, { email });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      // TODO: Call logout API if needed
      // await apiClient.post('/auth/logout');

      setToken(null);
      setUser(null);

      // Clear localStorage
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');

      // Clear Sentry user
      clearSentryUser();

      // Track logout
      analytics.trackEvent({
        action: 'logout',
        category: 'auth',
      });

      logger.info('User logged out');
    } catch (error) {
      logger.error('Logout failed', error as Error);
      // Still clear local state even if API call fails
      setToken(null);
      setUser(null);
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
    }
  };

  const register = async (email: string, _password: string, username?: string): Promise<void> => {
    try {
      setIsLoading(true);

      // TODO: Replace with actual API call
      // const response = await apiClient.post('/auth/register', { email, password, username });
      // const { token: newToken, user: newUser } = response;

      // Mock implementation for now
      const mockToken = 'mock_jwt_token_' + Date.now();
      const mockUser: User = {
        id: '2',
        email,
        username: username || email.split('@')[0],
      };

      setToken(mockToken);
      setUser(mockUser);

      localStorage.setItem('auth_token', mockToken);
      localStorage.setItem('auth_user', JSON.stringify(mockUser));

      setSentryUser(mockUser);

      analytics.trackEvent({
        action: 'register',
        category: 'auth',
        label: email,
      });

      logger.info('User registered', { email });
    } catch (error) {
      logger.error('Registration failed', error as Error, { email });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const refreshToken = async (): Promise<void> => {
    try {
      // TODO: Implement token refresh
      // const response = await apiClient.post('/auth/refresh');
      // setToken(response.token);
      logger.debug('Token refresh called');
    } catch (error) {
      logger.error('Token refresh failed', error as Error);
      // If refresh fails, logout user
      await logout();
    }
  };

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    isAuthenticated: !!user && !!token,
    login,
    logout,
    register,
    refreshToken,
  };

  return React.createElement(AuthContext.Provider, { value }, children);
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

