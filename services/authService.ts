import axios from 'axios';
import { LoginCredentials, AuthResponse } from '../types/auth';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3000';

export class AuthService {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, credentials);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNREFUSED') {
          throw new Error('Não foi possível conectar com o servidor. Verifique se o backend está rodando.');
        }
        if (error.response) {
          throw new Error(error.response.data?.message || error.response.data?.error || 'Erro ao fazer login');
        }
        if (error.request) {
          throw new Error('Sem resposta do servidor. Verifique sua conexão de rede.');
        }
      }
      
      throw new Error('Erro de conexão com o servidor');
    }
  }
}