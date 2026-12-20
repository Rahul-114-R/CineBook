import { useEffect, useState } from 'react';
import api from '../../services/api';
import LoadingScreen from '../../components/LoadingScreen';
import { useToast } from '../../components/Toast';

const empty = {
  title: '', description: '', poster_url: '', backdrop_url: '', trailer_url: '',
  language: 'Hindi', certification: 'UA', duration_minutes: 150,
  release_date: new Date().toISOString().slice(0, 10),
  release_status: 'NOW_SHOWING', rating: 0, genres: '',
};

export default function AdminMovies() {
  const toast = useToast();
  const [movies, setMovies] = useState(null);
  const [genres, setGenres] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setMovies(null);
    api
      .get('/movies', { params: { status: 'ALL', limit: 100 } })
      .then(({ data }) => setMovies(data.data.movies || []))
      .catch(() => setMovies([]));
  };

  useEffect(() => {
    load();
    api.get('/admin/genres').then(({ data }) => setGenres(data.data.genres || [])).catch(() => {});
  }, []);

  const openCreate = () => { setEditing(null); setForm(empty); setShowForm(true); };
  const openEdit = (m) => {
    setEditing(m);
    setForm({
      ...m,
      genres: (m.genres || '').split(',').map((x) => x.trim()).join(','),
    });
    setShowForm(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, duration_minutes: Number(form.duration_minutes), rating: Number(form.rating) };
      if (editing) await api.put(`/movies/${editing.movie_id}`, payload);
      else await api.post('/movies', payload);
      toast.success(editing ? 'Movie updated' : 'Movie created');
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const setReleaseStatus = async (m, status) => {
    try {
      await api.put(`/movies/${m.movie_id}`, { release_status: status });
      toast.success(`Movie marked ${status}`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="section-title text-xl">Manage movies</h2>
        <button onClick={openCreate} className="btn-primary">+ Add movie</button>
      </div>

      {!movies ? (
        <LoadingScreen />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-white/40">
                <th className="p-3">Movie</th>
                <th className="p-3">Language</th>
                <th className="p-3">Rating</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {movies.map((m) => (
                <tr key={m.movie_id} className="border-b border-white/5 hover:bg-white/[0.02]">
                  <td className="p-3">
                    <div className="font-medium text-white">{m.title}</div>
                    <div className="text-xs text-white/40">{m.genres || '—'}</div>
                  </td>
                  <td className="p-3">{m.language}</td>
                  <td className="p-3">⭐ {m.rating}</td>
                  <td className="p-3">
                    <select
                      value={m.release_status}
                      onChange={(e) => setReleaseStatus(m, e.target.value)}
                      className="rounded-lg bg-midnight-800 border border-white/10 px-2 py-1 text-xs"
                    >
                      <option>NOW_SHOWING</option>
                      <option>COMING_SOON</option>
                      <option>ARCHIVED</option>
                    </select>
                  </td>
                  <td className="p-3 text-right">
                    <button onClick={() => openEdit(m)} className="btn-ghost !px-3 !py-1 !text-xs">
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 overflow-y-auto">
          <form onSubmit={save} className="card w-full max-w-2xl p-6 space-y-4 my-8">
            <h3 className="section-title text-xl">{editing ? 'Edit movie' : 'Add movie'}</h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label">Title</label>
                <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input min-h-[70px]" />
              </div>
              <div>
                <label className="label">Poster URL</label>
                <input value={form.poster_url} onChange={(e) => setForm({ ...form, poster_url: e.target.value })} className="input" />
              </div>
              <div>
                <label className="label">Backdrop URL</label>
                <input value={form.backdrop_url} onChange={(e) => setForm({ ...form, backdrop_url: e.target.value })} className="input" />
              </div>
              <div>
                <label className="label">Language</label>
                <input value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} className="input" />
              </div>
              <div>
                <label className="label">Certification</label>
                <select value={form.certification} onChange={(e) => setForm({ ...form, certification: e.target.value })} className="input">
                  {['U', 'UA', 'A'].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Duration (min)</label>
                <input type="number" value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: e.target.value })} className="input" />
              </div>
              <div>
                <label className="label">Release date</label>
                <input type="date" value={form.release_date} onChange={(e) => setForm({ ...form, release_date: e.target.value })} className="input" />
              </div>
              <div>
                <label className="label">Rating (0-10)</label>
                <input type="number" step="0.1" min="0" max="10" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} className="input" />
              </div>
              <div>
                <label className="label">Status</label>
                <select value={form.release_status} onChange={(e) => setForm({ ...form, release_status: e.target.value })} className="input">
                  <option>NOW_SHOWING</option>
                  <option>COMING_SOON</option>
                  <option>ARCHIVED</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="label">Genres (comma separated names)</label>
                <input value={form.genres} onChange={(e) => setForm({ ...form, genres: e.target.value })} className="input" placeholder="Action, Drama" />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="btn-ghost">Cancel</button>
              <button className="btn-primary" disabled={saving}>
                {saving ? 'Saving…' : editing ? 'Update movie' : 'Create movie'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}