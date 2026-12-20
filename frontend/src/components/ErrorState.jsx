import { Link } from 'react-router-dom';

export default function ErrorState({ title = 'Oops', message, retry }) {
  return (
    <div className="card mx-auto max-w-md p-10 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-cine-red/15 text-2xl">
        🎬
      </div>
      <h2 className="section-title mb-2">{title}</h2>
      <p className="text-sm text-white/50 mb-6">{message}</p>
      {retry && (
        <button onClick={retry} className="btn-primary">
          Try again
        </button>
      )}
      {!retry && (
        <Link to="/" className="btn-ghost">
          Back to home
        </Link>
      )}
    </div>
  );
}