export interface UnreadDmRow {
  recipient_profile_id: string;
  read_at: string | null;
  deleted_by_recipient: boolean;
}

/** Count inbound unread DMs that the recipient has not deleted. */
export function countUnreadInbox(
  rows: UnreadDmRow[],
  myProfileId: string,
): number {
  return rows.filter(row =>
    row.recipient_profile_id === myProfileId &&
    !row.read_at &&
    !row.deleted_by_recipient,
  ).length;
}
