import { describe, it, expect } from 'vitest';
import { countUnreadInbox } from '@/lib/network-unread';

describe('countUnreadInbox', () => {
  const me = 'profile-me';

  it('counts unread inbound messages and drops deleted ones', () => {
    const rows = [
      { recipient_profile_id: me, read_at: null, deleted_by_recipient: false },
      { recipient_profile_id: me, read_at: '2026-12-21T00:00:00Z', deleted_by_recipient: false },
      { recipient_profile_id: me, read_at: null, deleted_by_recipient: true },
      { recipient_profile_id: 'other', read_at: null, deleted_by_recipient: false },
    ];
    expect(countUnreadInbox(rows, me)).toBe(1);
  });

  it('returns 0 after the remaining unread message is marked read', () => {
    const rows = [
      { recipient_profile_id: me, read_at: '2026-12-21T01:00:00Z', deleted_by_recipient: false },
    ];
    expect(countUnreadInbox(rows, me)).toBe(0);
  });
});
