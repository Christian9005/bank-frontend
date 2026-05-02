export type AccountType = 'SAVINGS' | 'CHECKING';

export interface Account {
  id: number;
  number: string;
  type: AccountType;
  initialBalance: number;
  active: boolean;
  customerName: string;
}

export interface AccountRequest {
  number: string;
  type: AccountType;
  initialBalance: number;
  customerId: number;
  active: boolean;
}
