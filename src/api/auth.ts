import axios from './axios';

export interface LoginCredentials {
  username: string;
  password: string;
  mfaToken?: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: number;
    uuid: string;
    username: string;
    email: string;
    roles: Array<{
      id: number;
      name: string;
      displayName: string;
      permissions: Array<{
        id: number;
        name: string;
        resource: string;
        action: string;
      }>;
    }>;
  };
}

export interface MfaRequiredResponse {
  requiresMfa: boolean;
  message: string;
}

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<LoginResponse | MfaRequiredResponse> => {
    const response = await axios.post('/auth/login', credentials);
    return response.data;
  },

  logout: async () => {
    const response = await axios.post('/auth/logout');
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await axios.get('/auth/me');
    return response.data;
  },
};
