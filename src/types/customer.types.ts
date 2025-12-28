export interface Customer {
  id: number;
  code: string;
  firstName: string;
  lastName: string;
  documentType: string;
  documentNumber: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  customerType: 'individual' | 'business';
  taxId: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCustomerDto {
  code: string;
  firstName: string;
  lastName: string;
  documentType: string;
  documentNumber: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  customerType?: 'individual' | 'business';
  taxId?: string;
}

export interface UpdateCustomerDto {
  code?: string;
  firstName?: string;
  lastName?: string;
  documentType?: string;
  documentNumber?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  customerType?: 'individual' | 'business';
  taxId?: string;
  isActive?: boolean;
}

export interface CustomerFormData {
  code: string;
  firstName: string;
  lastName: string;
  documentType: string;
  documentNumber: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  customerType: 'individual' | 'business';
  taxId: string;
}
