import type { Role } from './role.types';

export interface User {
  id: number;
  username: string;
  email: string;
  mfaEnabled: boolean;
  failedLoginAttempts: number;
  lockedUntil: Date | null;
  lastLoginAt: Date | null;
  lastLoginIp: string | null;
  passwordChangedAt: Date;
  isActive: boolean;
  roles: Role[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserDto {
  username: string;
  email: string;
  password: string;
  roleIds?: number[];
}

export interface UpdateUserDto {
  username?: string;
  email?: string;
  password?: string;
  isActive?: boolean;
  roleIds?: number[];
}

export interface UserFormData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  roleIds: number[];
}
