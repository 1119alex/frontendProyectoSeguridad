import axiosInstance from './axios';
import type { StoreInventory, CreateStoreInventoryDto, UpdateStoreInventoryDto } from '../types/inventory.types';

export const storeInventoryApi = {
  /**
   * Obtener todo el inventario de tiendas
   * GET /store-inventory
   * Query params: storeId?, productId?
   * Requiere: inventario:list OR inventario:read
   */
  getAll: async (storeId?: number, productId?: number): Promise<StoreInventory[]> => {
    const params = new URLSearchParams();
    if (storeId) params.append('storeId', storeId.toString());
    if (productId) params.append('productId', productId.toString());

    const response = await axiosInstance.get<StoreInventory[]>(`/store-inventory?${params.toString()}`);
    return response.data;
  },

  /**
   * Obtener un registro de inventario por ID
   * GET /store-inventory/:id
   * Requiere: inventario:read
   */
  getById: async (id: number): Promise<StoreInventory> => {
    const response = await axiosInstance.get<StoreInventory>(`/store-inventory/${id}`);
    return response.data;
  },

  /**
   * Crear un nuevo registro de inventario
   * POST /store-inventory
   * Requiere: inventario:create
   */
  create: async (data: CreateStoreInventoryDto): Promise<StoreInventory> => {
    const response = await axiosInstance.post<StoreInventory>('/store-inventory', data);
    return response.data;
  },

  /**
   * Actualizar un registro de inventario existente
   * PATCH /store-inventory/:id
   * Requiere: inventario:update
   */
  update: async (id: number, data: UpdateStoreInventoryDto): Promise<StoreInventory> => {
    const response = await axiosInstance.patch<StoreInventory>(`/store-inventory/${id}`, data);
    return response.data;
  },

  /**
   * Eliminar un registro de inventario
   * DELETE /store-inventory/:id
   * Requiere: inventario:delete
   */
  delete: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/store-inventory/${id}`);
  },
};
