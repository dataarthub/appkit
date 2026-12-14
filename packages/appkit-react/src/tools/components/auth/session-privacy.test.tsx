// @vitest-environment jsdom
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { AuthProvider } from './AuthProvider';
import { MockAuthAdapter } from './adapters/mock-adapter';
import { useAuth } from './useAuth';
import type { User } from './types';

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

it('drops stale identity and waits for verification without echoing a remote change', async () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const adapter = new MockAuthAdapter();
  vi.spyOn(adapter, 'onAuthStateChanged').mockReturnValue(() => {});
  const pending = Promise.withResolvers<User | null>();
  const read = vi
    .spyOn(adapter, 'getCurrentUser')
    .mockResolvedValueOnce({ id: 'one', email: 'one@example.invalid' })
    .mockReturnValueOnce(pending.promise)
    .mockRejectedValueOnce(new Error('unavailable'));
  const { result, unmount } = renderHook(useAuth, {
    wrapper: ({ children }) => (
      <QueryClientProvider client={client}>
        <AuthProvider adapter={adapter} optimisticSession>
          {children}
        </AuthProvider>
      </QueryClientProvider>
    ),
  });
  await waitFor(() => expect(result.current.user?.id).toBe('one'));
  const key = 'dataarthub.auth.last-session';
  const marker = 'signed-in:' + crypto.randomUUID();
  localStorage.setItem(key, marker);
  act(() => {
    window.dispatchEvent(new StorageEvent('storage', { key }));
  });
  await waitFor(() => expect(result.current.user).toBeNull());
  expect(result.current.isLoggedOutKnown).toBe(false);
  expect(result.current.isSessionVerified).toBe(false);
  await act(async () =>
    pending.resolve({ id: 'two', email: 'two@example.invalid' }),
  );
  await waitFor(() => expect(result.current.user?.id).toBe('two'));
  expect(result.current.isSessionVerified).toBe(true);
  expect(localStorage.getItem(key)).toBe(marker);
  act(() => {
    window.dispatchEvent(new StorageEvent('storage', { key: null }));
  });
  await waitFor(() =>
    expect(result.current.error?.message).toBe('unavailable'),
  );
  expect(result.current.user).toBeNull();
  expect(result.current.isSessionVerified).toBe(false);
  expect(result.current.isLoggedOutKnown).toBe(false);
  unmount();
  window.dispatchEvent(new StorageEvent('storage', { key }));
  expect(read).toHaveBeenCalledTimes(3);
  client.clear();
});
