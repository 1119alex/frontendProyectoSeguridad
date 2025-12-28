import axios from './axios';

export interface MfaSetupResponse {
  secret: string;
  qrCode: string; // Base64 image
  manualEntryKey: string;
}

export interface MfaEnableRequest {
  token: string; // Código de 6 dígitos
}

export interface MfaVerifyRequest {
  token: string;
}

export interface MfaDisableRequest {
  password: string;
  token: string;
}

export const mfaApi = {
  // Obtener QR code para configurar MFA
  setup: async (): Promise<MfaSetupResponse> => {
    const response = await axios.post('/auth/mfa/setup');
    return response.data;
  },

  // Habilitar MFA después de escanear QR
  enable: async (data: MfaEnableRequest): Promise<{ message: string }> => {
    const response = await axios.post('/auth/mfa/enable', data);
    return response.data;
  },

  // Verificar un código MFA
  verify: async (data: MfaVerifyRequest): Promise<{ valid: boolean }> => {
    const response = await axios.post('/auth/mfa/verify', data);
    return response.data;
  },

  // Deshabilitar MFA
  disable: async (data: MfaDisableRequest): Promise<{ message: string }> => {
    const response = await axios.post('/auth/mfa/disable', data);
    return response.data;
  },
};
