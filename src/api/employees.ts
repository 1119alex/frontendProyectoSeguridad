import axiosInstance from './axios';
import type { Employee, CreateEmployeeDto, UpdateEmployeeDto } from '../types/employee.types';

export const employeesApi = {
  /**
   * Obtener todos los empleados
   * GET /employees
   */
  getAll: async (): Promise<Employee[]> => {
    const response = await axiosInstance.get<Employee[]>('/employees');
    return response.data;
  },

  /**
   * Obtener un empleado por ID
   * GET /employees/:id
   */
  getById: async (id: number): Promise<Employee> => {
    const response = await axiosInstance.get<Employee>(`/employees/${id}`);
    return response.data;
  },

  /**
   * Crear un nuevo empleado
   * POST /employees
   */
  create: async (data: CreateEmployeeDto): Promise<Employee> => {
    const response = await axiosInstance.post<Employee>('/employees', data);
    return response.data;
  },

  /**
   * Actualizar un empleado
   * PATCH /employees/:id
   */
  update: async (id: number, data: UpdateEmployeeDto): Promise<Employee> => {
    const response = await axiosInstance.patch<Employee>(`/employees/${id}`, data);
    return response.data;
  },

  /**
   * Desactivar un empleado
   * DELETE /employees/:id/deactivate
   */
  deactivate: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/employees/${id}/deactivate`);
  },

  /**
   * Eliminar un empleado
   * DELETE /employees/:id
   */
  delete: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/employees/${id}`);
  },
};
