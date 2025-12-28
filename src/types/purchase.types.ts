// Tipos que coinciden con el backend

export interface Supplier {
  id: number;
  name: string;
  idNumber: string;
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
  costPrice: number;
}

export interface PurchaseItem {
  id: number;
  purchaseId: number;
  productId: number;
  product: Product;
  quantityOrdered: number;
  quantityReceived: number;
  unitCost: number;
  subtotal: number;
  createdAt: string;
}

export type PurchaseStatus = 'draft' | 'ordered' | 'partial' | 'received' | 'cancelled';

export interface Purchase {
  id: number;
  purchaseNumber: string;
  supplierId: number;
  supplier: Supplier;
  purchaseDate: string;
  expectedDeliveryDate: string | null;
  actualDeliveryDate: string | null;
  subtotal: number;
  tax: number;
  discount: number;
  shippingCost: number;
  total: number;
  status: PurchaseStatus;
  notes: string | null;
  createdBy: number;
  creator: Employee;
  approvedBy: number | null;
  approver: Employee | null;
  receivedBy: number | null;
  receiver: Employee | null;
  items: PurchaseItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreatePurchaseItemDto {
  productId: number;
  quantity: number;
  unitCost: number;
}

export interface CreatePurchaseDto {
  purchaseNumber: string;
  supplierId: number;
  purchaseDate: string;
  expectedDeliveryDate?: string;
  status?: PurchaseStatus;
  notes?: string;
  createdBy: number;
  items: CreatePurchaseItemDto[];
}

export interface UpdatePurchaseDto {
  supplierId?: number;
  purchaseDate?: string;
  expectedDeliveryDate?: string;
  actualDeliveryDate?: string;
  status?: PurchaseStatus;
  notes?: string;
  approvedBy?: number;
  receivedBy?: number;
}

export interface PurchaseFormData {
  purchaseNumber: string;
  supplierId: string;
  purchaseDate: string;
  expectedDeliveryDate: string;
  status: string;
  notes: string;
  createdBy: string;
  items: {
    productId: string;
    quantityOrdered: string;
    unitCost: string;
  }[];
}
