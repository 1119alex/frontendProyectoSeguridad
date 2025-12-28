import axiosInstance from './axios';
import type { Transfer, CreateTransferDto, UpdateTransferDto } from '../types/transfer.types';

export const transfersApi = {
  /**
   * Obtener todas las transferencias
   * GET /transfers
   * Requiere: transferencias:list OR transferencias:read
   */
  getAll: async (): Promise<Transfer[]> => {
    const response = await axiosInstance.get<Transfer[]>('/transfers');
    return response.data;
  },

  /**
   * Obtener una transferencia por ID
   * GET /transfers/:id
   * Requiere: transferencias:read
   */
  getById: async (id: number): Promise<Transfer> => {
    const response = await axiosInstance.get<Transfer>(`/transfers/${id}`);
    return response.data;
  },

  /**
   * Crear una nueva transferencia
   * POST /transfers
   * Requiere: transferencias:create
   */
  create: async (data: CreateTransferDto): Promise<Transfer> => {
    const response = await axiosInstance.post<Transfer>('/transfers', data);
    return response.data;
  },

  /**
   * Actualizar una transferencia existente
   * PATCH /transfers/:id
   * Requiere: transferencias:update
   */
  update: async (id: number, data: UpdateTransferDto): Promise<Transfer> => {
    const response = await axiosInstance.patch<Transfer>(`/transfers/${id}`, data);
    return response.data;
  },

  /**
   * Eliminar una transferencia
   * DELETE /transfers/:id
   * Requiere: transferencias:delete
   */
  delete: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/transfers/${id}`);
  },
};
