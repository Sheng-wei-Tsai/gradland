import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

const mockRequireAdmin = vi.fn();
const mockRpc = vi.fn();
const mockFrom = vi.fn();
vi.mock('@/lib/auth-server', () => ({
  requireAdmin: mockRequireAdmin,
  createSupabaseService: () => ({ rpc: mockRpc, from: mockFrom }),
}));

const { GET: statsGET } = await import('@/app/api/admin/stats/route');
const { GET: usersGET } = await import('@/app/api/admin/users/route');
const get = (path: string) => new NextRequest(`http://localhost${path}`);

function rows(result: object) {
  const chain: Record<string, unknown> = {};
  for (const m of ['select', 'order']) chain[m] = vi.fn(() => chain);
  chain.limit = vi.fn(async () => result);
  chain.range = vi.fn(async () => result);
  return chain;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  mockRequireAdmin.mockResolvedValue({ id: 'admin' });
  mockRpc.mockResolvedValue({ data: { days: 30 }, error: null });
  mockFrom.mockReturnValue(rows({ data: [], count: 0, error: null }));
});

describe('GET /api/admin/stats', () => {
  it('refuses non-admins before reading anything', async () => {
    mockRequireAdmin.mockResolvedValue(null);
    expect((await statsGET(get('/api/admin/stats'))).status).toBe(403);
    expect(mockRpc).not.toHaveBeenCalled();
    expect(mockFrom).not.toHaveBeenCalled();
  });

  it.each([['7', 7], ['90', 90], ['99999', 30], ['abc', 30], ['', 30]])('period %s reads %i days', async (days, expected) => {
    const res = await statsGET(get(`/api/admin/stats?days=${days}`));
    expect(res.status).toBe(200);
    expect(mockRpc).toHaveBeenCalledWith('admin_site_stats', { p_days: expected });
  });

  it('returns 500 instead of zeros when the stats query fails', async () => {
    mockRpc.mockResolvedValue({ data: null, error: { message: 'boom' } });
    expect((await statsGET(get('/api/admin/stats'))).status).toBe(500);
  });
});

describe('GET /api/admin/users', () => {
  it('refuses non-admins', async () => {
    mockRequireAdmin.mockResolvedValue(null);
    expect((await usersGET(get('/api/admin/users'))).status).toBe(403);
    expect(mockFrom).not.toHaveBeenCalled();
  });

  it.each([['1', 0], ['3', 100], ['-1', 0], ['x', 0]])('page %s starts at row %i', async (page, from) => {
    const chain = rows({ data: [], count: 120, error: null });
    mockFrom.mockReturnValue(chain);
    const body = await (await usersGET(get(`/api/admin/users?page=${page}`))).json();
    expect(chain.range).toHaveBeenCalledWith(from, from + 49);
    expect(body.total).toBe(120);
  });
});
