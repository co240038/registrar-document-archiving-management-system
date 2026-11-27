// Pure permission decision (F1). No electron and no db import: the caller
// reads the users row at decision time and passes it in.
//
// permissions are stored as a JSON array of known keys on the users row.
// Admins always hold every permission; staff hold only the keys granted to
// them. Unknown keys are dropped rather than trusted.
const KNOWN_PERMISSIONS = [
  'add_students', 'add_documents', 'add_document_types',
  'delete_students', 'delete_documents', 'delete_document_types'
];

function parsePermissions(raw) {
  if (Array.isArray(raw)) {
    return [...new Set(raw.filter((key) => KNOWN_PERMISSIONS.includes(key)))];
  }
  if (typeof raw !== 'string' || raw.trim() === '') return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((key) => KNOWN_PERMISSIONS.includes(key)))];
  } catch {
    return [];
  }
}

function decidePermission({ session, userId, row, permission } = {}) {
  if (!session) return false;
  if (userId === null || userId === undefined) return false;
  if (String(session.userId) !== String(userId)) return false;
  if (!row || row.status !== 'active') return false;
  if (!KNOWN_PERMISSIONS.includes(permission)) return false;
  if (row.role === 'admin') return true;
  if (row.role !== 'user') return false;
  return parsePermissions(row.permissions).includes(permission);
}

module.exports = { KNOWN_PERMISSIONS, parsePermissions, decidePermission };
