import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLocationCtx } from '../context/LocationContext';

export default function Navbar() {
  const { user, loading, logout, hasRole } = useAuth();
  const { cities, city, setCity } = useLocationCtx();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const searchRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setUserOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const submitSearch = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-midnight-950/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0 group">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cine-gold text-midnight-950 transition-shadow duration-300 group-hover:shadow-glow">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M21 12l-9-9v6H3v6h9v6l9-9z" />
            </svg>
          </span>
          <span className="font-display text-lg font-bold tracking-widest">
            <span className="text-white">Cine</span>
            <span className="gold-text">verse</span>
          </span>
        </Link>

        {/* Desktop nav - slim luxury */}
        <nav className="ml-6 hidden lg:flex items-center gap-1">
          {[
            { to: '/movies', label: 'Movies' },
            { to: '/theatres', label: 'Theatres' },
          ].map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) => `nav-link-lux ${isActive ? 'active' : ''}`}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        {/* Search */}
        <form onSubmit={submitSearch} className="ml-auto hidden md:flex flex-1 max-w-[220px]">
          <div className="relative w-full">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search…"
              className="input !py-1.5 pr-8 !text-xs"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-white/40 hover:text-cine-gold"
              aria-label="Search"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </button>
          </div>
        </form>

        {/* City selector */}
        {cities.length > 0 && (
          <select
            value={city || ''}
            onChange={(e) => setCity(e.target.value)}
            className="hidden rounded-lg border border-white/10 bg-midnight-800 px-2.5 py-1.5 text-xs text-cine-silver focus:border-cine-gold/60 outline-none lg:block"
            title="Select city"
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                📍 {c}
              </option>
            ))}
          </select>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2">
          {loading ? (
            <div className="h-7 w-7 animate-pulse rounded-full bg-midnight-700" />
          ) : user ? (
            <div className="relative" ref={searchRef}>
              <button
                onClick={() => setUserOpen((o) => !o)}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-midnight-800 py-1 pl-1 pr-2.5 hover:border-cine-gold/40 transition"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-cine-gold/20 text-cine-gold text-[11px] font-bold">
                  {user.name?.charAt(0).toUpperCase()}
                </span>
                <span className="hidden sm:block max-w-[80px] truncate text-sm text-white/80">
                  {user.name}
                </span>
              </button>

              {userOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl border border-white/10 bg-midnight-900 shadow-deep p-1.5">
                  <div className="px-3 py-2 border-b border-white/5 mb-1">
                    <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                    <p className="text-xs text-white/40 truncate">{user.email}</p>
                  </div>
                  <Link to="/profile" className="dropdown-item" onClick={() => setUserOpen(false)}>
                    👤 My Profile
                  </Link>
                  <Link to="/profile/bookings" className="dropdown-item" onClick={() => setUserOpen(false)}>
                    🎟️ My Bookings
                  </Link>
                  {hasRole('ADMIN') && (
                    <Link to="/admin" className="dropdown-item" onClick={() => setUserOpen(false)}>
                      🛠️ Admin Panel
                    </Link>
                  )}
                  {hasRole('THEATRE_MANAGER') && (
                    <Link to="/manager" className="dropdown-item" onClick={() => setUserOpen(false)}>
                      🎬 Manager Panel
                    </Link>
                  )}
                  <button
                    onClick={async () => {
                      await logout();
                      setUserOpen(false);
                      setMobileOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-cine-red hover:bg-cine-red/10"
                  >
                    ⏻ Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn-dark !px-4 !py-1.5 hidden sm:inline-flex !text-xs">
                Sign in
              </Link>
              <Link to="/register" className="btn-primary !px-4 !py-1.5 hidden sm:inline-flex !text-xs">
                Sign up
              </Link>
              <Link to="/login" className="btn-ghost !px-3 !py-1.5 sm:hidden !text-xs">
                Login
              </Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden p-2 text-white/70 hover:text-white"
            aria-label="Menu"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {mobileOpen ? (
                <path d="M18 6 6 18M6 6l12 12" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/5 bg-midnight-900 px-4 py-3">
          <form onSubmit={submitSearch} className="mb-3 md:hidden">
            <div className="relative">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search…"
                className="input !py-2 pr-9"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-white/40"
              >
                🔍
              </button>
            </div>
          </form>
          <div className="flex flex-col gap-1">
            <NavLink to="/movies" className={navLinkCb} onClick={() => setMobileOpen(false)}>
              🎞️ Movies
            </NavLink>
            <NavLink to="/theatres" className={navLinkCb} onClick={() => setMobileOpen(false)}>
              🏢 Theatres
            </NavLink>
            {city && (
              <div className="sm:hidden px-3 py-2 text-sm text-white/50">
                📍 Current city: <span className="text-white">{city}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

const navLinkCb = ({ isActive }) =>
  `px-3 py-2 rounded-lg text-sm font-medium transition ${
    isActive ? 'text-cine-gold bg-white/5' : 'text-white/60 hover:text-white'
  }`;