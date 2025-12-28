// Tipos que coinciden con el backend

export interface Store {
  id: number;
  name: string;
}

export interface Customer {
  id: number;
  firstName: string;
  lastName: string;
  documentNumber: string;
}

export interface Employee {
  id: number;
  firstName: string;
  lastName: string;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  salePrice: number;
}

export interface SaleItem {
  id: number;
  saleId: number;
  productId: number;
  product: Product;
  quantity: number;
  unitPrice: number;
  discount: number;
  subtotal: number;
  createdAt: string;
}

export interface Sale {
  id: number;
  saleNumber: string;
  storeId: number;
  store: Store;
  customerId: number | null;
  customer: Customer | null;
  saleDate: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'transfer' | 'credit';
  paymentStatus: 'pending' | 'partial' | 'paid' | 'cancelled';
  notes: string | null;
  soldBy: number;
  employee: Employee;
  items: SaleItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateSaleItemDto {
  productId: number;
  quantity: number;
  unitPrice: number;
  discount?: number;
}

export interface CreateSaleDto {
  saleNumber: string;
  storeId: number;
  customerId?: number;
  saleDate: string;
  paymentMethod: 'cash' | 'card' | 'transfer' | 'credit';
  paymentStatus?: 'pending' | 'partial' | 'paid' | 'cancelled';
  notes?: string;
  soldBy: number;
  items: CreateSaleItemDto[];
}

export interface SaleFormData {
  saleNumber: string;
  storeId: string;
  customerId: string;
  saleDate: string;
  paymentMethod: string;
  paymentStatus: string;
  notes: string;
  soldBy: string;
  items: {
    productId: string;
    quantity: string;
    unitPrice: string;
    discount: string;
  }[];
}
