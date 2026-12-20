export default function EmptyState({ icon = '🍿', title, message, action }) {
  return (
    <div className="card mx-auto max-w-md p-10 text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="section-title text-xl mb-2">{title}</h3>
      {message && <p className="text-sm text-white/50 mb-6">{message}</p>}
      {action}
    </div>
  );
}