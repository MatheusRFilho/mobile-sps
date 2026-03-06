import React, { createContext, ReactNode, useContext, useState } from 'react';
import { Alert } from 'react-native';
import { AuthService } from '../services/authService';
import { AuthContextType, LoginCredentials, User } from '../types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const authService = new AuthService();

  const login = async (credentials: LoginCredentials): Promise<User | null> => {
    try {
      setIsLoading(true);
      const response = await authService.login(credentials);
      
      let authToken, authUser;
      
      if (response.data && response.data.token) {
        authToken = response.data.token;
        authUser = response.data.user;
      } else if (response.token && response.user) {
        authToken = response.token;
        authUser = response.user;
      } else if (response.access_token) {
        authToken = response.access_token;
        authUser = response.user;
      } else {
        authToken = response.token || response.access_token;
        authUser = response.user;
      }
      
      if (!authToken) {
        throw new Error('Token não encontrado na resposta da API');
      }
      
      setToken(authToken);
      setUser(authUser);
      
      
      return authUser;
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao fazer login');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = (navigateToLogin?: () => void): void => {
    setUser(null);
    setToken(null);
    
    if (navigateToLogin) {
      navigateToLogin();
    }
  };

  const isAuthenticated = !!token && !!user;

  const value: AuthContextType = {
    user,
    token,
    login,
    logout,
    isLoading,
    isAuthenticated,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};