import type { Role } from '@/types';

export type Action =
  | 'post:view'
  | 'post:create'
  | 'post:resolve'
  | 'post:moderate';

const PERMISSIONS: Record<Role | 'guest', ReadonlySet<Action>> = {
  guest: new Set<Action>(['post:view']),
  member: new Set<Action>(['post:view', 'post:create', 'post:resolve']),
  admin: new Set<Action>(['post:view', 'post:moderate']),
};

export const can = (role: Role | undefined, action: Action): boolean => {
  const key = role ?? 'guest';
  return PERMISSIONS[key].has(action);
};
