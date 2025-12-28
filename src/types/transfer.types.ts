// Tipos que coinciden con el backend

export interface Employee {
  id: number;
  firstName: string;
  lastName: string;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
}

export interface TransferItem {
  id: number;
  transferId: number;
  productId: number;
  product: Product;
  quantityRequested: number;
  quantitySent: number;
  quantityReceived: number;
  createdAt: string;
}

export type LocationType = 'store' | 'warehouse';
export type TransferStatus = 'pending' | 'in_transit' | 'received' | 'cancelled';

export interface Transfer {
  id: number;
  transferNumber: string;
  fromType: LocationType;
  fromId: number;
  toType: LocationType;
  toId: number;
  transferDate: string;
  expectedArrivalDate: string | null;
  actualArrivalDate: string | null;
  status: TransferStatus;
  notes: string | null;
  requestedBy: number;
  requester: Employee;
  approvedBy: number | null;
  approver: Employee | null;
  receivedBy: number | null;
  receiver: Employee | null;
  items: TransferItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateTransferItemDto {
  productId: number;
  quantityRequested: number;
}

export interface CreateTransferDto {
  transferNumber: string;
  fromType: LocationType;
  fromId: number;
  toType: LocationType;
  toId: number;
  transferDate: string;
  expectedArrivalDate?: string;
  status?: TransferStatus;
  notes?: string;
  requestedBy: number;
  items: CreateTransferItemDto[];
}

export interface UpdateTransferDto {
  fromType?: LocationType;
  fromId?: number;
  toType?: LocationType;
  toId?: number;
  transferDate?: string;
  expectedArrivalDate?: string;
  actualArrivalDate?: string;
  status?: TransferStatus;
  notes?: string;
  approvedBy?: number;
  receivedBy?: number;
}

export interface TransferFormData {
  transferNumber: string;
  fromType: string;
  fromId: string;
  toType: string;
  toId: string;
  transferDate: string;
  expectedArrivalDate: string;
  status: string;
  notes: string;
  requestedBy: string;
  items: {
    productId: string;
    quantityRequested: string;
  }[];
}
