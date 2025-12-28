export interface Permission {
  id: number;
  name: string;
  displayName: string;
  description: string | null;
  module: string;
  action: string;
  createdAt: string;
  updatedAt: string;
}
