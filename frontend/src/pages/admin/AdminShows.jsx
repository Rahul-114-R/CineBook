import { useEffect, useState } from 'react';
import api from '../../services/api';
import LoadingScreen from '../../components/LoadingScreen';
import { useToast } from '../../components/Toast';

export default function AdminShows() {
  const toast = useToast();
  const [shows, setShows] = useState(null);
  const [movies, setMovies] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [screens, setScreens] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    movie_id: '', theatre_id: '', screen_id: '',
    show_date: new Date().toISOString().slice(0, 10),
    start_time: '', end_time: '',
  });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setShows(null);
    api.get('/admin/shows').then(({ data }) => setShows(data.data.shows || [])).catch(() => setShows([]));
  };

  useEffect(() => {
    load();
    api.get('/admin/movies', { params: { status: 'ALL', limit: 100 } }).then(({ data }) => setMovies(data.data.movies || []));
    api.get('/admin/theatres').then(({ data }) => setTheatres(data.data.theatres || []));
  }, []);

  const fetchScreens = async (theatreId) => {
    if (!theatreId) { setScreens([]); return; }
    const { data } = await api.get(`/admin/theatres/${theatreId}/screens`);
    setScreens(data.data.screens || []);
  };

  const setTheatre = (theatreId) => {
    setForm((f) => ({ ...f, theatre_id: theatreId, screen_id: '' }));
    fetchScreens(theatreId);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        movie_id: Number(form.movie_id),
        screen_id: Number(form.screen_id),
        show_date: form.show_date,
        start_time: form.start_time,
        end_time: form.end_time || undefined,
      };
      await api.post('/admin/shows', payload);
      toast.success('Show created');
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="section-title text-xl">Manage shows</h2>
        <button onClick={() => setShowForm(true)} className="btn-primary">+ Add show</button>
      </div>

      {!shows ? (
        <LoadingScreen />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-white/40">
                <th className="p-3">Movie</th>
                <th className="p-3">Date</th>
                <th className="p-3">Time</th>
                <th className="p-3">Theatre</th>
                <th className="p-3">Screen</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {shows.map((s) => (
                <tr key={s.show_id} className="border-b border-white/5">
                  <td className="p-3 font-medium text-white">{s.movie_title}</td>
                  <td className="p-3">{s.show_date}</td>
                  <td className="p-3">{s.start_time?.slice(0, 5)} – {s.end_time?.slice(0, 5)}</td>
                  <td className="p-3">{s.theatre_name}</td>
                  <td className="p-3">{s.screen_name}</td>
                  <td className="p-3"><span className="chip bg-white/5 text-white/60">{s.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 overflow-y-auto">
          <form onSubmit={save} className="card w-full max-w-lg p-6 space-y-4 my-8">
            <h3 className="section-title text-xl">Add show</h3>
            <div>
              <label className="label">Movie</label>
              <select required value={form.movie_id} onChange={(e) => setForm({ ...form, movie_id: e.target.value })} className="input">
                <option value="">Select movie…</option>
                {movies.map((m) => (
                  <option key={m.movie_id} value={m.movie_id}>{m.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Theatre</label>
              <select required value={form.theatre_id} onChange={(e) => setTheatre(e.target.value)} className="input">
                <option value="">Select theatre…</option>
                {theatres.map((t) => (
                  <option key={t.theatre_id} value={t.theatre_id}>{t.name} · {t.city}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Screen</label>
              <select required value={form.screen_id} onChange={(e) => setForm({ ...form, screen_id: e.target.value })} className="input">
                <option value="">Select screen…</option>
                {screens.map((s) => (
                  <option key={s.screen_id} value={s.screen_id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="label">Date</label>
                <input type="date" required value={form.show_date} onChange={(e) => setForm({ ...form, show_date: e.target.value })} className="input" />
              </div>
              <div>
                <label className="label">Start</label>
                <input type="time" required value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} className="input" />
              </div>
              <div>
                <label className="label">End (optional)</label>
                <input type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} className="input" />
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="btn-ghost">Cancel</button>
              <button className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Create show'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}