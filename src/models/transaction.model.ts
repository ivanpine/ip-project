export enum TransactionStatus {
  SUCCESS = 'success',
  FAILED = 'failed',
  PENDING = 'pending'
}

export interface Transaction {
  id: string;
  terminalId: string;
  terminalName: string;
  amount: number;
  status: TransactionStatus;
  timestamp: string;
  customerId?: string;
  paymentMethod?: string;
  errorMessage?: string;
}

