import type { User } from './types';

/**
 * A stored display snapshot, not proof of a valid authenticated session.
 * See createSessionCache for writes, expiration checks and host verification.
 *
 * @see createSessionCache for the canonical usage example.
 */
export interface SessionCacheEntry {
  /** Last confirmed display user; null records an explicitly logged-out state. */
  user: User | null;
  /** Expiration timestamp in milliseconds since the Unix epoch. */
  exp: number;
}

/**
 * Storage settings for createSessionCache; no providers or CSS are required.
 * @see createSessionCache for the canonical usage example.
 */
export interface SessionCacheOptions {
  /** localStorage key; defaults to dataarthub.auth.last-session. */
  key?: string;
  /** Snapshot lifetime in milliseconds; defaults to seven days. */
  ttl?: number;
}

const DEFAULT_KEY = 'dataarthub.auth.last-session';
const DEFAULT_TTL = 7 * 24 * 60 * 60 * 1000;

/**
 * Best-effort browser snapshot storage; see createSessionCache for usage.
 * @see createSessionCache for the canonical usage example.
 */
export interface SessionCache {
  /** Resolved storage key shared with storage-event subscribers. */
  readonly key: string;
  /**
   * Read the stored snapshot without enforcing expiration.
   *
   * @returns A copy of this instance’s entry, or null after another sign-in, reload, clear or storage failure.
   *
   * @remarks See createSessionCache for the write/read usage pattern.
   */
  read(): SessionCacheEntry | null;
  /**
   * Keep ID and email in memory with a fresh expiration and write a change marker.
   *
   * @param user - Display user or null for confirmed logout; exclude secrets.
   *
   * @returns No value; storage failures and server writes are ignored.
   *
   * @remarks See createSessionCache for the write/read usage pattern.
   */
  write(user: User | null): void;
  /**
   * Remove the snapshot for this key.
   *
   * @returns No value; server calls and storage failures are ignored.
   *
   * @remarks Obtain this helper from createSessionCache, then call cache.clear().
   */
  clear(): void;
  /**
   * Check whether the stored expiration is still in the future.
   *
   * @returns True for a readable snapshot with exp greater than Date.now(), including a logged-out snapshot.
   *
   * @remarks See createSessionCache for a guarded read example.
   */
  hasValid(): boolean;
}

/**
 * Keeps optimistic display data in memory and shares only a sign-in marker across tabs.
 *
 * @param options - Optional storage key and lifetime; defaults to the shared key and seven days.
 *
 * @returns Helpers that read, write, clear and check expiration without authenticating a user.
 *
 * @remarks read() returns a copy of the current instance snapshot, which may be expired;
 * hasValid() checks expiration. Server reads return null and writes/clears do nothing.
 * Only the user ID and email are kept in memory. Browser storage holds a change marker.
 * Storage failures are ignored. Never pass tokens
 * or secrets; verify the actual session with the backend before allowing protected work.
 *
 * @example
 * ```ts
 * import { createSessionCache, type User } from '@alneas/appkit-react/tools/auth';
 * export function rememberSession(user: User | null) {
 *   const cache = createSessionCache({ ttl: 24 * 60 * 60 * 1000 });
 *   cache.write(user); // null records confirmed logout.
 *   const snapshot = cache.hasValid() ? cache.read() : null;
 *   return snapshot;
 * }
 * ```
 */
export function createSessionCache(options: SessionCacheOptions = {}): SessionCache {
  const key = options.key ?? DEFAULT_KEY;
  const ttl = options.ttl ?? DEFAULT_TTL;

  let snapshot: SessionCacheEntry | null = null;
  let marker: string | null = null;
  const valid = (raw: string) => raw === 'signed-out' || /^signed-in:[a-f0-9-]{36}$/.test(raw);
  if (typeof window !== 'undefined') {
    try {
      const storage = window.localStorage;
      for (let i = storage.length - 1; i >= 0; i--) {
        const name = storage.key(i);
        if (name && (name === key || name === DEFAULT_KEY || name.startsWith(DEFAULT_KEY + ':')) &&
            !valid(storage.getItem(name) ?? '')) storage.removeItem(name);
      }
    } catch { /* Storage can be disabled. */ }
  }
  const read = (): SessionCacheEntry | null => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(key);
      // Retire previous versions that serialized entire users.
      if (raw !== null && !valid(raw)) {
        window.localStorage.removeItem(key);
      }
      if (snapshot && raw !== marker) snapshot = null;
      return snapshot && structuredClone(snapshot);
    } catch {
      snapshot = null;
      return null;
    }
  };

  const write = (user: User | null): void => {
    if (typeof window === 'undefined') return;
    snapshot = null;
    try {
      marker = user ? 'signed-in:' + crypto.randomUUID() : 'signed-out';
      window.localStorage.setItem(key, marker);
      snapshot = { user: user && { id: user.id, email: user.email }, exp: Date.now() + ttl };
    } catch {
      // Storage is optional.
    }
  };

  const clear = (): void => {
    snapshot = null;
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* noop */
    }
  };

  return {
    key,
    read,
    write,
    clear,
    hasValid: () => {
      const hit = read();
      return hit != null && hit.exp > Date.now();
    },
  };
}

/**
 * Subscribes to browser storage events for one session-cache key.
 *
 * @param key - Exact localStorage key to observe.
 *
 * @param onChanged - Synchronous callback invoked when a storage event has this exact key.
 *
 * @returns Cleanup that removes the listener; a no-op function on the server.
 *
 * @remarks Browser storage events generally come from other documents, not the writing
 * window. Clearing storage also triggers revalidation. The callback
 * should reverify the session; its errors are not caught by this listener.
 *
 * @example
 * ```ts
 * import {
 *   createSessionCache, subscribeSessionCacheStorageEvent,
 * } from '@alneas/appkit-react/tools/auth';
 * export function watchSession(reverify: () => void) {
 *   const cache = createSessionCache();
 *   return subscribeSessionCacheStorageEvent(cache.key, reverify);
 * }
 * // Call the returned cleanup when the host subscription is disposed.
 * ```
 */
export function subscribeSessionCacheStorageEvent(
  key: string,
  onChanged: () => void,
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: StorageEvent) => {
    if (e.key === key || e.key === null) onChanged();
  };
  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}
