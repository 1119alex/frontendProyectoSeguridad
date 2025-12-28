// Tipos que coinciden con el backend para inventarios (tienda y almacén)

export interface Product {
  id: number;
  sku: string;
  name: string;
  salePrice: number;
  costPrice: number;
}

export interface Store {
  id: number;
  name: string;
  address: string;
}

export interface Warehouse {
  id: number;
  name: string;
  address: string;
}

// ==================== STORE INVENTORY ====================

export interface StoreInventory {
  id: number;
  productId: number;
  product: Product;
  storeId: number;
  store: Store;
  quantity: number;
  reservedQuantity: number;
  lastRestockDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateStoreInventoryDto {
  productId: number;
  storeId: number;
  quantity?: number;
  reservedQuantity?: number;
  lastRestockDate?: string;
}

export interface UpdateStoreInventoryDto {
  quantity?: number;
  reservedQuantity?: number;
  lastRestockDate?: string;
}

export interface StoreInventoryFormData {
  productId: string;
  storeId: string;
  quantity: string;
  reservedQuantity: string;
  lastRestockDate: string;
}

// ==================== WAREHOUSE INVENTORY ====================

export interface WarehouseInventory {
  id: number;
  productId: number;
  product: Product;
  warehouseId: number;
  warehouse: Warehouse;
  quantity: number;
  reservedQuantity: number;
  lastRestockDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateWarehouseInventoryDto {
  productId: number;
  warehouseId: number;
  quantity?: number;
  reservedQuantity?: number;
  lastRestockDate?: string;
}

export interface UpdateWarehouseInventoryDto {
  quantity?: number;
  reservedQuantity?: number;
  lastRestockDate?: string;
}

export interface WarehouseInventoryFormData {
  productId: string;
  warehouseId: string;
  quantity: string;
  reservedQuantity: string;
  lastRestockDate: string;
}
