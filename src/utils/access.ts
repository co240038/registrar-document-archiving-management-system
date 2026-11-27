import type { PermissionKey, User } from '@/types'

// Convenience only: the main process enforces the same switches on every call.
export function hasPermission(user: Pick<User, 'role' | 'permissions'>, permission: PermissionKey): boolean {
  if (user.role === 'admin') return true
  return (user.permissions ?? []).includes(permission)
}

export function canAddStudents(user: Pick<User, 'role' | 'permissions'>): boolean {
  return hasPermission(user, 'add_students')
}

export function canAddDocuments(user: Pick<User, 'role' | 'permissions'>): boolean {
  return hasPermission(user, 'add_documents')
}

export function canAddDocumentTypes(user: Pick<User, 'role' | 'permissions'>): boolean {
  return hasPermission(user, 'add_document_types')
}

export function canDeleteStudents(user: Pick<User, 'role' | 'permissions'>): boolean {
  return hasPermission(user, 'delete_students')
}

export function canDeleteDocuments(user: Pick<User, 'role' | 'permissions'>): boolean {
  return hasPermission(user, 'delete_documents')
}

export function canDeleteDocumentTypes(user: Pick<User, 'role' | 'permissions'>): boolean {
  return hasPermission(user, 'delete_document_types')
}
