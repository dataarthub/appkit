import { expect, it, vi } from 'vitest';
import { createSessionCache } from './session-cache';

it('keeps display identities out of browser storage and retires legacy snapshots', () => {
  const store = new Map<string, string>();
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
      removeItem: (key: string) => store.delete(key),
    },
  });
  try {
    const user = {
      id: 'private-user',
      email: 'private@example.invalid',
      metadata: { token: 'private' },
    };
    const cache = createSessionCache();
    store.set(cache.key, JSON.stringify({ user, exp: Date.now() + 10000 }));
    expect(cache.read()).toBeNull();
    expect(store.has(cache.key)).toBe(false);
    cache.write(user);
    expect(cache.read()?.user?.id).toBe(user.id);
    expect(store.get(cache.key)).not.toContain('private');
    expect(createSessionCache().read()).toBeNull();
    cache.write(null);
    expect(cache.read()?.user).toBeNull();
    cache.clear();
    expect(cache.hasValid()).toBe(false);
  } finally {
    vi.unstubAllGlobals();
  }
});

it('retires previous provider caches and invalidates a displayed user after a new tab signs in', () => {
  const store = new Map([
    ['dataarthub.auth.last-session:old:scope', '{"email":"private"}'],
    ['other', 'unrelated'],
  ]);
  vi.stubGlobal('window', {
    localStorage: {
      get length() {
        return store.size;
      },
      key: (i: number) => [...store.keys()][i] ?? null,
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    },
  });
  try {
    const first = createSessionCache();
    expect(store.has('dataarthub.auth.last-session:old:scope')).toBe(false);
    expect(store.get('other')).toBe('unrelated');
    first.write({ id: 'first', email: 'one@example.invalid' });
    createSessionCache().write({ id: 'second', email: 'two@example.invalid' });
    expect(first.read()).toBeNull();
  } finally {
    vi.unstubAllGlobals();
  }
});

it('never logs a password reset address in the preview adapter', async () => {
  const { MockAuthAdapter } = await import('./adapters/mock-adapter');
  const log = vi.spyOn(console, 'log').mockImplementation(() => {});
  try {
    await new MockAuthAdapter().resetPassword('synthetic@example.invalid');
    expect(log).not.toHaveBeenCalled();
  } finally {
    log.mockRestore();
  }
});
