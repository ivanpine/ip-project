export enum AlertType {
  TERMINAL_OFFLINE = 'terminal_offline',
  TRANSACTION_FAILED = 'transaction_failed',
  MAINTENANCE_REQUIRED = 'maintenance_required',
  SYSTEM_ERROR = 'system_error'
}

export enum AlertSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export interface Alert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  message: string;
  terminalId?: string;
  transactionId?: string;
  timestamp: string;
  read: boolean;
}

