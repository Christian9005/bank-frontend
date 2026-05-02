export type MovementType = 'CREDIT' | 'DEBIT';

export interface Movement {
  id: number;
  date: string;
  type: MovementType;
  amount: number;
  balance: number;
  accountNumber: string;
  idempotencyKey?: string;
}

export interface MovementRequest {
  accountNumber: string;
  type: MovementType;
  amount: number;
}
