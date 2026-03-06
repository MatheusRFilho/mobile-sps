import axios from 'axios';
import { UserListResponse, UserListParams, User } from '../types/auth';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:3000';

export class UserService {
  private getAuthHeaders(token: string) {
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  async getUsers(token: string, params?: UserListParams): Promise<UserListResponse> {
    try {
      const queryParams = new URLSearchParams();
      
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.search) queryParams.append('search', params.search);
      if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
      if (params?.sortOrder) queryParams.append('sortOrder', params.sortOrder);

      const url = `${API_URL}/users${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      
      const response = await axios.get(url, {
        headers: this.getAuthHeaders(token)
      });

      // Se a resposta for um array simples (sem paginação)
      if (Array.isArray(response.data)) {
        return {
          data: response.data
        };
      }

      // Se a resposta for paginada
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        throw new Error(error.response.data?.error || error.response.data?.message || 'Erro ao buscar usuários');
      }
      throw new Error('Erro de conexão com o servidor');
    }
  }

  async getUserById(token: string, id: number): Promise<User> {
    try {
      const response = await axios.get(`${API_URL}/users/${id}`, {
        headers: this.getAuthHeaders(token)
      });
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        throw new Error(error.response.data?.error || error.response.data?.message || 'Erro ao buscar usuário');
      }
      throw new Error('Erro de conexão com o servidor');
    }
  }

  async createUser(token: string, userData: {
    name: string;
    email: string;
    password: string;
    type: string;
    language?: string;
    theme?: string;
  }): Promise<User> {
    try {
      const response = await axios.post(`${API_URL}/users`, userData, {
        headers: this.getAuthHeaders(token)
      });
      return response.data.user;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        throw new Error(error.response.data?.error || error.response.data?.message || 'Erro ao criar usuário');
      }
      throw new Error('Erro de conexão com o servidor');
    }
  }

  async updateUser(token: string, id: number, userData: Partial<{
    name: string;
    email: string;
    password: string;
    type: string;
    language: string;
    theme: string;
  }>): Promise<User> {
    try {
      const response = await axios.put(`${API_URL}/users/${id}`, userData, {
        headers: this.getAuthHeaders(token)
      });
      return response.data.user;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        throw new Error(error.response.data?.error || error.response.data?.message || 'Erro ao atualizar usuário');
      }
      throw new Error('Erro de conexão com o servidor');
    }
  }

  async deleteUser(token: string, id: number): Promise<void> {
    try {
      await axios.delete(`${API_URL}/users/${id}`, {
        headers: this.getAuthHeaders(token)
      });
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        throw new Error(error.response.data?.error || error.response.data?.message || 'Erro ao deletar usuário');
      }
      throw new Error('Erro de conexão com o servidor');
    }
  }
}