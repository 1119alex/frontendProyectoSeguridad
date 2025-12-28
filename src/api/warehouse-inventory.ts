import axiosInstance from './axios';
import type { WarehouseInventory, CreateWarehouseInventoryDto, UpdateWarehouseInventoryDto } from '../types/inventory.types';

export const warehouseInventoryApi = {
  /**
   * Obtener todo el inventario de almacenes
   * GET /warehouse-inventory
   * Query params: warehouseId?, productId?
   * Requiere: inventario:list OR inventario:read
   */
  getAll: async (warehouseId?: number, productId?: number): Promise<WarehouseInventory[]> => {
    const params = new URLSearchParams();
    if (warehouseId) params.append('warehouseId', warehouseId.toString());
    if (productId) params.append('productId', productId.toString());

    const response = await axiosInstance.get<WarehouseInventory[]>(`/warehouse-inventory?${params.toString()}`);
    return response.data;
  },

  /**
   * Obtener un registro de inventario por ID
   * GET /warehouse-inventory/:id
   * Requiere: inventario:read
   */
  getById: async (id: number): Promise<WarehouseInventory> => {
    const response = await axiosInstance.get<WarehouseInventory>(`/warehouse-inventory/${id}`);
    return response.data;
  },

  /**
   * Crear un nuevo registro de inventario
   * POST /warehouse-inventory
   * Requiere: inventario:create
   */
  create: async (data: CreateWarehouseInventoryDto): Promise<WarehouseInventory> => {
    const response = await axiosInstance.post<WarehouseInventory>('/warehouse-inventory', data);
    return response.data;
  },

  /**
   * Actualizar un registro de inventario existente
   * PATCH /warehouse-inventory/:id
   * Requiere: inventario:update
   */
  update: async (id: number, data: UpdateWarehouseInventoryDto): Promise<WarehouseInventory> => {
    const response = await axiosInstance.patch<WarehouseInventory>(`/warehouse-inventory/${id}`, data);
    return response.data;
  },

  /**
   * Eliminar un registro de inventario
   * DELETE /warehouse-inventory/:id
   * Requiere: inventario:delete
   */
  delete: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/warehouse-inventory/${id}`);
  },
};
