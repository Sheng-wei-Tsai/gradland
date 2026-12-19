'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import AdminGuard from '@/components/AdminGuard';

interface UserRow {
  id: string;
  full_name: string;
  email: string;
  role: string;
  created_at: string;
  subscription_tier: string;
  onboarding_completed: boolean | null;
  deleted_at: string | null;
}

function fmt(d: string) {
  return new Date(d).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
}

function UsersTable() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [acting, setActing] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, pageSize: 50 });

  useEffect(() => {
    let current = true;
    fetch(`/api/admin/users?page=${page}`)
      .then(async r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(d => {
        if (!current) return;
        setUsers(d.users);
        setMeta({ total: d.total, pageSize: d.pageSize });
        setError('');
      })
      .catch(() => { if (current) setError('Failed to load members'); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [page]);

  const setRole = async (id: string, role: string) => {
    setActing(id);
    const res = await fetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    });
    const data = await res.json();
    if (data.user) setUsers(prev => prev.map(u => u.id === id ? { ...u, role: data.user.role } : u));
    setActing(null);
  };

  const banUser = async (id: string) => {
    if (!confirm('Delete all comments and ban this user?')) return;
    setActing(id);
    const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
    if (res.ok) setUsers(prev => prev.map(u => u.id === id ? { ...u, role: 'banned' } : u));
    else setError('Failed to ban this member');
    setActing(null);
  };

  if (loading) return <p style={{ color: 'var(--text-muted)' }}>Loading…</p>;
  if (error)   return <p style={{ color: 'var(--vermilion)' }}>{error}</p>;

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto', padding: '3rem 1.5rem' }}>
      <p style={{ marginBottom: '2rem', fontSize: '0.88rem' }}>
        <Link href="/admin" style={{ color: 'var(--terracotta)' }}>← Admin</Link>
      </p>
      <h1 style={{ fontFamily: "'Lora', serif", fontSize: '1.8rem', color: 'var(--brown-dark)', marginBottom: '2rem' }}>
        Members
      </h1>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--parchment)', textAlign: 'left' }}>
              {['Name', 'Email', 'Role', 'Plan', 'Setup', 'Joined', 'Actions'].map(h => (
                <th key={h} style={{ padding: '0.5rem 0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} style={{ borderBottom: '1px solid var(--parchment)' }}>
                <td style={{ padding: '0.65rem 0.75rem', color: 'var(--brown-dark)', fontWeight: 500 }}>{u.full_name || '—'}</td>
                <td style={{ padding: '0.65rem 0.75rem', color: 'var(--text-muted)' }}>{u.email}</td>
                <td style={{ padding: '0.65rem 0.75rem' }}>
                  <span className={`role-pill role-pill-${u.role === 'admin' ? 'admin' : u.role === 'banned' ? 'banned' : 'user'}`}>
                    {u.role}
                  </span>
                </td>
                <td style={{ padding: '0.65rem 0.75rem', color: 'var(--text-muted)' }}>{u.deleted_at ? 'Deleted' : u.subscription_tier}</td>
                <td style={{ padding: '0.65rem 0.75rem', color: 'var(--text-muted)' }}>{u.onboarding_completed ? 'Done' : 'Not finished'}</td>
                <td style={{ padding: '0.65rem 0.75rem', color: 'var(--text-muted)' }}>{fmt(u.created_at)}</td>
                <td style={{ padding: '0.65rem 0.75rem' }}>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    {u.role !== 'admin' && (
                      <button onClick={() => setRole(u.id, 'admin')} disabled={acting === u.id}
                        style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem', borderRadius: '6px', border: '1px solid var(--gold)', color: 'var(--gold)', background: 'transparent', cursor: 'pointer' }}>
                        Make admin
                      </button>
                    )}
                    {u.role === 'admin' && (
                      <button onClick={() => setRole(u.id, 'user')} disabled={acting === u.id}
                        style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem', borderRadius: '6px', border: '1px solid var(--parchment)', color: 'var(--text-muted)', background: 'transparent', cursor: 'pointer' }}>
                        Remove admin
                      </button>
                    )}
                    {u.role !== 'banned' && (
                      <button onClick={() => banUser(u.id)} disabled={acting === u.id}
                        style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem', borderRadius: '6px', border: '1px solid var(--vermilion)', color: 'var(--vermilion)', background: 'transparent', cursor: 'pointer' }}>
                        Ban
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        <span>{meta.total} member{meta.total === 1 ? '' : 's'}</span>
        {meta.total > meta.pageSize && (
          <>
            <button type="button" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</button>
            <span>Page {page} of {Math.ceil(meta.total / meta.pageSize)}</span>
            <button type="button" disabled={page * meta.pageSize >= meta.total} onClick={() => setPage(p => p + 1)}>Next</button>
          </>
        )}
      </div>
    </div>
  );
}

export default function AdminUsersPage() {
  return <AdminGuard><UsersTable /></AdminGuard>;
}
