import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <div className="font-display text-7xl font-extrabold gold-text">404</div>
      <h1 className="section-title mt-2">Page not found</h1>
      <p className="text-white/50 mt-2 mb-6">
        The reel you are looking for has been cut. Let us take you back to the lobby.
      </p>
      <Link to="/" className="btn-primary">Go to homepage</Link>
    </div>
  );
}