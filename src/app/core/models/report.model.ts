export interface StatementResponse {
  customerName: string;
  customerId: number;
  totalDebits: number;
  totalCredits: number;
  accounts: StatementAccount[];
}

export interface StatementAccount {
  accountNumber: string;
  accountType: string;
  initialBalance: number;
  active: boolean;
  movements: StatementMovement[];
}

export interface StatementMovement {
  date: string;
  type: string;
  amount: number;
  balance: number;
}

export interface StatementDocumentResponse {
  fileName: string;
  contentType: string;
  base64: string;
}
