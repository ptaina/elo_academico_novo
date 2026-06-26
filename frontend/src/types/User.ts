export type UserRole = 'ADMIN' | 'CONTRIBUTOR';
export type UserStatus = 'ACTIVE' | 'BLOCKED';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  status?: UserStatus;
}
