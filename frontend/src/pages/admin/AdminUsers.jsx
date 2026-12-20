import { useEffect, useState } from 'react';
import api from '../../services/api';
import LoadingScreen from '../../components/LoadingScreen';
import { useToast } from '../../components/Toast';

export default function AdminUsers() {
  const toast = useToast();
  const [users, setUsers] = useState(null);
  const [search, setSearch] = useState('');

  const load = () => {
    setUsers(null);
    api
      .get('/admin/users', { params: { search: search || undefined, limit: 100 } })
      .then(({ data }) => setUsers(data.data.users || []))
      .catch(() => setUsers([]));
  };

  useEffect(load, [search]);

  const setStatus = async (user, status) => {
    try {
      await api.patch(`/admin/users/${user.user_id}/status`, { status });
      toast.success(`${user.name} marked ${status}`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <div className="mb-5 flex items-center gap-3">
        <h2 className="section-title text-xl">User management</h2>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, username or email…"
          className="input max-w-xs ml-auto"
        />
      </div>

      {!users ? (
        <LoadingScreen />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-white/40">
                <th className="p-3">User</th>
                <th className="p-3">Username</th>
                <th className="p-3">Phone</th>
                <th className="p-3">Role</th>
                <th className="p-3">Status</th>
                <th className="p-3">Joined</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.user_id} className="border-b border-white/5">
                  <td className="p-3">
                    <div className="font-medium text-white">{u.name}</div>
                    <div className="text-xs text-white/40">{u.email}</div>
                  </td>
                  <td className="p-3 text-white/80">{u.username || '—'}</td>
                  <td className="p-3">{u.phone || '—'}</td>
                  <td className="p-3">
                    <span className={`chip ${u.role === 'ADMIN' ? 'bg-cine-gold/15 text-cine-gold' : u.role === 'THEATRE_MANAGER' ? 'bg-sky-500/15 text-sky-400' : 'bg-white/5 text-white/60'}`}>
                      {u.role.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={`chip ${u.status === 'ACTIVE' ? 'bg-emerald-500/15 text-emerald-400' : u.status === 'SUSPENDED' ? 'bg-cine-red/15 text-cine-red' : 'bg-yellow-500/15 text-yellow-400'}`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="p-3 text-white/40">{u.created_at?.slice(0, 10)}</td>
                  <td className="p-3 text-right">
                    {u.role === 'USER' ? (
                      u.status === 'SUSPENDED' ? (
                        <button onClick={() => setStatus(u, 'ACTIVE')} className="btn-ghost !px-3 !py-1 !text-xs">
                          Reactivate
                        </button>
                      ) : (
                        <button onClick={() => setStatus(u, 'SUSPENDED')} className="btn-danger !px-3 !py-1 !text-xs">
                          Suspend
                        </button>
                      )
                    ) : (
                      <span className="text-xs text-white/30">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}