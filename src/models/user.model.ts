export enum UserRole {
  ADMIN = 'admin',
  VIEWER = 'viewer'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

