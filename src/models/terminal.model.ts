export enum TerminalStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  MAINTENANCE = 'maintenance'
}

export interface Terminal {
  id: string;
  name: string;
  location: string;
  status: TerminalStatus;
  lastSeen: string;
  transactionCount: number;
  createdAt: string;
}

