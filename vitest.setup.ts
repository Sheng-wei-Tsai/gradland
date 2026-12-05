import '@testing-library/jest-dom';
import { vi, beforeEach } from 'vitest';

// ── Env vars ──────────────────────────────────────────────────────────────────
process.env.NEXT_PUBLIC_SUPABASE_URL    = 'https://test.supabase.co';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key';
process.env.SUPABASE_SERVICE_ROLE_KEY   = 'test-service-key';
process.env.NEXT_PUBLIC_APP_URL         = 'https://gradland.au';
// Routes guard on OPENAI_API_KEY before the (mocked) OpenAI client is reached;
// without a value here every OpenAI route test gets 503 in CI.
process.env.OPENAI_API_KEY              = 'test-openai-key';

// ── next/headers mock ─────────────────────────────────────────────────────────
// cookies() requires a Next.js request scope that doesn't exist in Vitest/jsdom.
// We mock it globally so route handlers that call createSupabaseServer() don't
// throw "cookies was called outside a request scope".
// By default the store is empty (no session) → routes return 401.
// Individual tests can override via vi.mocked(cookies).mockReturnValueOnce(...).
vi.mock('next/headers', () => ({
  cookies: vi.fn(() => ({
    get:    vi.fn().mockReturnValue(undefined),
    getAll: vi.fn().mockReturnValue([]),
    has:    vi.fn().mockReturnValue(false),
    set:    vi.fn(),
    delete: vi.fn(),
  })),
  headers: vi.fn(() => new Headers()),
}));

// ── localStorage isolation ────────────────────────────────────────────────────
// Node 25+ exposes a stub globalThis.localStorage without methods unless
// --localstorage-file is passed, which shadows jsdom's Storage implementation.
// Ensure a compliant in-memory Storage shim is installed when missing.
function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() { return store.size; },
    clear() { store.clear(); },
    getItem(key: string) { return store.has(key) ? store.get(key)! : null; },
    key(index: number) { return Array.from(store.keys())[index] ?? null; },
    removeItem(key: string) { store.delete(key); },
    setItem(key: string, value: string) { store.set(String(key), String(value)); },
  };
}

if (typeof globalThis.localStorage?.clear !== 'function') {
  Object.defineProperty(globalThis, 'localStorage', {
    value: createMemoryStorage(),
    configurable: true,
    writable: true,
  });
}
if (typeof globalThis.sessionStorage?.clear !== 'function') {
  Object.defineProperty(globalThis, 'sessionStorage', {
    value: createMemoryStorage(),
    configurable: true,
    writable: true,
  });
}

// Component tests that call goTo() persist step to localStorage. Without a
// reset, later tests in the same suite start mid-flow (e.g. step 1 instead of
// step 0) and can't find the "Let's go" button.
beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});
