// Pure password-change decision. No electron and no db import: the caller
// reads the actor's users row at decision time and passes it in.
//
// Everyone — staff and administrator alike — may change only their own
// password. The role deliberately plays no part in this decision.
function decidePasswordChange({ session, actorId, targetUserId, row } = {}) {
  if (!session) return { allowed: false, error: 'Permission denied.' };
  if (actorId === null || actorId === undefined) return { allowed: false, error: 'Permission denied.' };
  if (String(session.userId) !== String(actorId)) return { allowed: false, error: 'Permission denied.' };
  if (targetUserId === null || targetUserId === undefined) {
    return { allowed: false, error: 'You can only change your own password.' };
  }
  if (String(targetUserId) !== String(actorId)) {
    return { allowed: false, error: 'You can only change your own password.' };
  }
  if (!row || row.status !== 'active') return { allowed: false, error: 'Permission denied.' };
  return { allowed: true };
}

module.exports = { decidePasswordChange };
