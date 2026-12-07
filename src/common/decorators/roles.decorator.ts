import { SetMetadata } from '@nestjs/common';
import { ROLES_KEY, UserRole } from '../constants';

/** Restricts a route to the given roles (checked by RolesGuard). */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
