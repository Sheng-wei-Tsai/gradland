import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

const mockGetUser = vi.fn();
const mockMaybeSingle = vi.fn();
const mockLimit = vi.fn();
const mockOrder = vi.fn();
const mockEq = vi.fn();
const mockSelect = vi.fn();
const mockInsert = vi.fn();
const mockCountHead = vi.fn();

function chain() {
  const c: Record<string, unknown> = {};
  c.select = mockSelect.mockReturnValue(c);
  c.eq = mockEq.mockReturnValue(c);
  c.order = mockOrder.mockReturnValue(c);
  c.limit = mockLimit;
  c.insert = mockInsert.mockReturnValue(c);
  c.maybeSingle = mockMaybeSingle;
  return c;
}

vi.mock('@/lib/auth-server', () => ({
  createSupabaseService: () => ({ from: () => chain() }),
  createSupabaseServer: vi.fn().mockResolvedValue({
    auth: { getUser: mockGetUser },
    from: vi.fn(() => chain()),
  }),
}));

const { GET, POST } = await import('@/app/api/network/stories/route');

function makePost(body: object) {
  return new NextRequest('http://localhost/api/network/stories', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'content-type': 'application/json' },
  });
}

describe('network success stories', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUser.mockResolvedValue({ data: { user: null } });
    mockLimit.mockResolvedValue({ data: [], error: null });
    mockSelect.mockImplementation((_cols?: string, opts?: { count?: string; head?: boolean }) => {
      if (opts?.head) return { eq: vi.fn().mockResolvedValue({ count: 0 }) };
      return chain();
    });
  });

  it('returns published stories without inventing samples', async () => {
    mockLimit.mockResolvedValueOnce({
      data: [{ id: 's1', role_title: 'Junior developer', city: 'Brisbane', channel: 'job_board', practical_steps: 'Applied through the employer careers page after checking the ad.' }],
      error: null,
    });
    const res = await GET();
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.stories).toHaveLength(1);
    expect(JSON.stringify(body)).not.toMatch(/sample testimonial/i);
  });

  it('rejects a story without consent', async () => {
    mockGetUser.mockResolvedValueOnce({ data: { user: { id: 'u1' } } });
    const res = await POST(makePost({
      role_title: 'Junior developer',
      city: 'Brisbane',
      channel: 'alumni',
      practical_steps: 'Asked an alumni contact what the graduate program actually involved.',
      consent_publish: false,
    }));
    expect(res.status).toBe(400);
  });
});
