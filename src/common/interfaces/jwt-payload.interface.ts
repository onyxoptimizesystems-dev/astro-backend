import { UserRole } from '../constants';

/** Access-token claims issued by the auth module. */
export interface JwtPayload {
  sub: string; // user id
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface AuthUser {
  id: string;
  role: UserRole;
}
