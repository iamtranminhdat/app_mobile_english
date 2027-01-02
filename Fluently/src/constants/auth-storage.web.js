export function readAuth() {
  try {
    const stored = globalThis.localStorage.getItem('fluently-auth');
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function writeAuth(auth) {
  try {
    if (auth) globalThis.localStorage.setItem('fluently-auth', JSON.stringify(auth));
    else globalThis.localStorage.removeItem('fluently-auth');
  } catch {
    // Storage may be unavailable in private browsing.
  }
}
