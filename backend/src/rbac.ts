export type RoleName =
  | 'CUSTOMER'
  | 'SUPER_ADMIN'
  | 'STORE_MANAGER'
  | 'DELIVERY_PARTNER';

export const PRIMARY_ROLES: RoleName[] = [
  'CUSTOMER',
  'SUPER_ADMIN',
  'STORE_MANAGER',
  'DELIVERY_PARTNER',
];

export type PermissionKey =
  | 'products:read'
  | 'products:write'
  | 'categories:write'
  | 'inventory:write'
  | 'customers:manage'
  | 'orders:read_own'
  | 'orders:create'
  | 'orders:manage_all'
  | 'pos:manage'
  | 'deliveries:assign'
  | 'deliveries:assigned_only'
  | 'returns:request'
  | 'returns:manage'
  | 'reports:store'
  | 'reports:full'
  | 'coupons:manage'
  | 'users:manage'
  | 'settings:manage'
  | 'audit:read';

export const ROLE_PERMISSIONS: Record<RoleName, PermissionKey[]> = {
  CUSTOMER: [
    'products:read',
    'orders:read_own',
    'orders:create',
    'returns:request',
  ],
  SUPER_ADMIN: [
    'products:read',
    'products:write',
    'categories:write',
    'inventory:write',
    'customers:manage',
    'orders:read_own',
    'orders:create',
    'orders:manage_all',
    'pos:manage',
    'deliveries:assign',
    'returns:manage',
    'reports:store',
    'reports:full',
    'coupons:manage',
    'users:manage',
    'settings:manage',
    'audit:read',
  ],
  STORE_MANAGER: [
    'products:read',
    'products:write',
    'categories:write',
    'inventory:write',
    'customers:manage',
    'orders:manage_all',
    'pos:manage',
    'deliveries:assign',
    'returns:manage',
    'reports:store',
    'coupons:manage',
  ],
  DELIVERY_PARTNER: ['deliveries:assigned_only'],
};

export function hasPermission(role: RoleName, perm: PermissionKey): boolean {
  return ROLE_PERMISSIONS[role]?.includes(perm) ?? false;
}
