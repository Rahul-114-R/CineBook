export default function LoadingScreen({ label = 'Loading the magic…' }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="relative h-14 w-14">
        <div className="absolute inset-0 rounded-full border-4 border-midnight-700" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-cine-gold animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center text-cine-gold">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M21 12l-9-9v6H3v6h9v6l9-9z" />
          </svg>
        </div>
      </div>
      <p className="text-sm text-white/50 animate-pulse">{label}</p>
    </div>
  );
}