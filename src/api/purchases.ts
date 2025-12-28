import axiosInstance from './axios';
import type { Purchase, CreatePurchaseDto, UpdatePurchaseDto } from '../types/purchase.types';

export const purchasesApi = {
  /**
   * Obtener todas las compras
   * GET /purchases
   * Requiere: compras:list OR compras:read
   */
  getAll: async (): Promise<Purchase[]> => {
    const response = await axiosInstance.get<Purchase[]>('/purchases');
    return response.data;
  },

  /**
   * Obtener una compra por ID
   * GET /purchases/:id
   * Requiere: compras:read
   */
  getById: async (id: number): Promise<Purchase> => {
    const response = await axiosInstance.get<Purchase>(`/purchases/${id}`);
    return response.data;
  },

  /**
   * Crear una nueva compra
   * POST /purchases
   * Requiere: compras:create
   */
  create: async (data: CreatePurchaseDto): Promise<Purchase> => {
    const response = await axiosInstance.post<Purchase>('/purchases', data);
    return response.data;
  },

  /**
   * Actualizar una compra existente
   * PATCH /purchases/:id
   * Requiere: compras:update
   */
  update: async (id: number, data: UpdatePurchaseDto): Promise<Purchase> => {
    const response = await axiosInstance.patch<Purchase>(`/purchases/${id}`, data);
    return response.data;
  },

  /**
   * Eliminar una compra
   * DELETE /purchases/:id
   * Requiere: compras:delete
   */
  delete: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/purchases/${id}`);
  },
};
