const builtInRoleLabels = new Map([
  ['role_global_admin', 'roles.role_admin'],
  ['role_global_maintainer', 'roles.role_maintainer'],
  ['role_global_instructor', 'roles.role_instructor'],
  ['role_global_user', 'roles.role_user'],
])

export function roleLabel(
  role: { name?: string; role_uuid?: string },
  translate: (_key: string) => string,
): string {
  const label = builtInRoleLabels.get(role.role_uuid ?? '')
  return label ? translate(label) : role.name ?? ''
}
