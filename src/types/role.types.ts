import type { Permission } from './permission.types';

export interface Role {
  id: number;
  uuid: string;
  name: string;
  displayName: string;
  description: string | null;
  isActive: boolean;
  permissions: Permission[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateRoleDto {
  name: string;
  displayName: string;
  description?: string;
  permissionIds?: number[];
}

export interface UpdateRoleDto {
  name?: string;
  displayName?: string;
  description?: string;
  isActive?: boolean;
  permissionIds?: number[];
}

export interface RoleFormData {
  name: string;
  displayName: string;
  description: string;
  permissionIds: number[];
}
