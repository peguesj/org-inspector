import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { googleLogout } from '@react-oauth/google';

interface User {
  email: string;
  name: string;
  picture: string;
  access_token: string;
  expires_at: number;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credential: string, accessToken: string) => Promise<void>;
  logout: () => void;
  hasValidToken: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored auth data on mount
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      // Check if token is still valid
      if (userData.expires_at > Date.now()) {
        setUser(userData);
      } else {
        // Token expired, clear storage
        localStorage.removeItem('user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (credential: string, accessToken: string) => {
    try {
      // Decode the base64 credential to get user info
      const decoded = JSON.parse(atob(credential));
      
      const userData: User = {
        email: decoded.email,
        name: decoded.name,
        picture: decoded.picture,
        access_token: accessToken,
        expires_at: Date.now() + (3600 * 1000) // Token valid for 1 hour
      };
      
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const logout = () => {
    googleLogout();
    setUser(null);
    localStorage.removeItem('user');
  };

  const hasValidToken = () => {
    return user !== null && user.expires_at > Date.now();
  };

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    hasValidToken
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};