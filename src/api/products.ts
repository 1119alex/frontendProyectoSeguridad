import axiosInstance from './axios';
import type { Product, CreateProductDto, UpdateProductDto } from '../types/product.types';

export const productsApi = {
  /**
   * Obtener todos los productos
   * GET /products
   * Requiere: productos:list OR productos:read
   */
  getAll: async (): Promise<Product[]> => {
    const response = await axiosInstance.get<Product[]>('/products');
    return response.data;
  },

  /**
   * Obtener un producto por ID
   * GET /products/:id
   * Requiere: productos:read
   */
  getById: async (id: number): Promise<Product> => {
    const response = await axiosInstance.get<Product>(`/products/${id}`);
    return response.data;
  },

  /**
   * Crear un nuevo producto
   * POST /products
   * Requiere: productos:create
   */
  create: async (data: CreateProductDto): Promise<Product> => {
    const response = await axiosInstance.post<Product>('/products', data);
    return response.data;
  },

  /**
   * Actualizar un producto existente
   * PATCH /products/:id
   * Requiere: productos:update
   */
  update: async (id: number, data: UpdateProductDto): Promise<Product> => {
    const response = await axiosInstance.patch<Product>(`/products/${id}`, data);
    return response.data;
  },

  /**
   * Eliminar un producto
   * DELETE /products/:id
   * Requiere: productos:delete
   */
  delete: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/products/${id}`);
  },
};
