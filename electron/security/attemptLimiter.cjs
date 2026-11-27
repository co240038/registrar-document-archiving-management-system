// In-memory limiter for failed current-password attempts (F5). The clock is
// injected so tests do not sleep. After `maxAttempts` failures the key is
// locked for `lockMs`; a success clears the key.
function createAttemptLimiter({ now = () => Date.now(), maxAttempts = 5, lockMs = 30000 } = {}) {
  const entries = new Map();

  function isBlocked(key) {
    const entry = entries.get(key);
    if (!entry || !entry.blockedUntil) return false;
    if (now() < entry.blockedUntil) return true;
    entries.delete(key);
    return false;
  }

  function recordFailure(key) {
    const entry = entries.get(key) || { failures: 0, blockedUntil: 0 };
    entry.failures += 1;
    if (entry.failures >= maxAttempts) {
      entry.failures = 0;
      entry.blockedUntil = now() + lockMs;
    }
    entries.set(key, entry);
    return { blocked: Boolean(entry.blockedUntil) };
  }

  function reset(key) {
    entries.delete(key);
  }

  return { isBlocked, recordFailure, reset };
}

module.exports = { createAttemptLimiter };
