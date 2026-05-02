export interface Customer {
  id: number;
  name: string;
  gender?: string;
  age?: number;
  identification: string;
  address?: string;
  phone?: string;
  active: boolean;
}

export interface CustomerRequest {
  name: string;
  gender?: string;
  age?: number;
  identification: string;
  address?: string;
  phone?: string;
  password: string;
  active: boolean;
}
