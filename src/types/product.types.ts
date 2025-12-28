// Tipos que coinciden con el backend

export interface Category {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  sku: string;
  barcode: string | null;
  name: string;
  description: string | null;
  category: Category | null;
  costPrice: number;
  salePrice: number;
  weightKg: number | null;
  dimensionsCm: string | null;
  minStock: number;
  maxStock: number | null;
  reorderPoint: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductDto {
  sku: string;
  name: string;
  costPrice: number;
  salePrice: number;
  barcode?: string;
  description?: string;
  categoryId?: number;
  weightKg?: number;
  dimensionsCm?: string;
  minStock?: number;
  maxStock?: number;
  reorderPoint?: number;
}

export interface UpdateProductDto {
  sku?: string;
  barcode?: string;
  name?: string;
  description?: string;
  categoryId?: number;
  costPrice?: number;
  salePrice?: number;
  weightKg?: number;
  dimensionsCm?: string;
  minStock?: number;
  maxStock?: number;
  reorderPoint?: number;
  isActive?: boolean;
}

export interface ProductFormData {
  sku: string;
  barcode: string;
  name: string;
  description: string;
  categoryId: string;
  costPrice: string;
  salePrice: string;
  weightKg: string;
  dimensionsCm: string;
  minStock: string;
  maxStock: string;
  reorderPoint: string;
}
