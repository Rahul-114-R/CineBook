import { NavLink, Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingScreen from '../../components/LoadingScreen';

const tabs = [
  { to: '/manager', label: 'Dashboard', end: true },
  { to: '/manager/bookings', label: 'Bookings' },
];

export default function ManagerLayout() {
  const { user, initialized } = useAuth();

  if (!initialized) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'THEATRE_MANAGER') {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <p className="text-white/50 mb-4">Theatre manager access only.</p>
        <NavLink to="/" className="btn-ghost">Back home</NavLink>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="section-title mb-6">Theatre Manager Panel</h1>

      <div className="mb-6 flex gap-2">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              `rounded-xl px-4 py-2 text-sm font-semibold transition border ${
                isActive
                  ? 'bg-cine-gold text-midnight-950 border-cine-gold'
                  : 'bg-midnight-900 text-white/60 border-white/10 hover:text-white'
              }`
            }
          >
            {t.label}
          </NavLink>
        ))}
      </div>

      <Outlet />
    </div>
  );
}