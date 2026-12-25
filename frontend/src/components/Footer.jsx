
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-white/5 bg-midnight-950">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cine-gold text-midnight-950">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21 12l-9-9v6H3v6h9v6l9-9z" />
                </svg>
              </span>
              <span className="font-display text-lg font-bold">
                <span className="text-white">Cine</span>
                <span className="gold-text">Verse</span>
              </span>
            </div>
            <p className="text-sm text-white/40">
              Book movie tickets, reserve seats, order snacks — all in one cinematic experience.
            </p>
          </div>

          <div>
            <h4 className="label mb-3">Explore</h4>
            <ul className="space-y-2 text-sm text-white/50">
              <li><Link className="hover:text-cine-gold" to="/movies?status=NOW_SHOWING">Now Showing</Link></li>
              <li><Link className="hover:text-cine-gold" to="/theatres">Theatres</Link></li>
              <li><Link className="hover:text-cine-gold" to="/movies?status=COMING_SOON">Coming Soon</Link></li>
              <li><Link className="hover:text-cine-gold" to="/search">Search</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="label mb-3">Support</h4>
            <ul className="space-y-2 text-sm text-white/50">
              <li><Link className="hover:text-cine-gold" to="/profile">My Account</Link></li>
              <li><Link className="hover:text-cine-gold" to="/profile/bookings">My Bookings</Link></li>
              <li><Link className="hover:text-cine-gold" to="/login">Sign in</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="label mb-3">Contact</h4>
            <ul className="space-y-2 text-sm text-white/50">
              <li>hello@cinebook.in</li>
              <li>+91 00000 00000</li>
              <li>Mon–Sun · 9am–11pm</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/5 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/30">
          <p>© {new Date().getFullYear()} CineVerse. A DBMS college project.</p>
          <p>Made with ❤️ for cinema lovers</p>
        </div>
      </div>
    </footer>
  );
}
