import axiosInstance from './axios';
import type { Sale, CreateSaleDto } from '../types/sale.types';

export const salesApi = {
  /**
   * Obtener todas las ventas
   * GET /sales
   * Requiere: ventas:list OR ventas:read
   */
  getAll: async (): Promise<Sale[]> => {
    const response = await axiosInstance.get<Sale[]>('/sales');
    return response.data;
  },

  /**
   * Obtener una venta por ID
   * GET /sales/:id
   * Requiere: ventas:read
   */
  getById: async (id: number): Promise<Sale> => {
    const response = await axiosInstance.get<Sale>(`/sales/${id}`);
    return response.data;
  },

  /**
   * Crear una nueva venta
   * POST /sales
   * Requiere: ventas:create
   */
  create: async (data: CreateSaleDto): Promise<Sale> => {
    const response = await axiosInstance.post<Sale>('/sales', data);
    return response.data;
  },

  /**
   * Eliminar una venta
   * DELETE /sales/:id
   * Requiere: ventas:delete
   */
  delete: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/sales/${id}`);
  },
};
