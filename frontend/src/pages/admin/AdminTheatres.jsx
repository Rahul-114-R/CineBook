import { useEffect, useState } from 'react';
import api from '../../services/api';
import LoadingScreen from '../../components/LoadingScreen';
import { useToast } from '../../components/Toast';

export default function AdminTheatres() {
  const toast = useToast();
  const [theatres, setTheatres] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '', address: '', city: '', pincode: '', phone: '', amenities: '',
  });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setTheatres(null);
    api
      .get('/admin/theatres')
      .then(({ data }) => setTheatres(data.data.theatres || []))
      .catch(() => setTheatres([]));
  };

  useEffect(load, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/theatres', {
        ...form,
        amenities: form.amenities.split(',').map((x) => x.trim()).filter(Boolean),
      });
      toast.success('Theatre created');
      setShowForm(false);
      setForm({ name: '', address: '', city: '', pincode: '', phone: '', amenities: '' });
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const assignManager = async (theatreId) => {
    const email = window.prompt('Manager email:');
    if (!email) return;
    try {
      await api.post('/admin/theatres/assign-manager', { theatre_id: theatreId, manager_email: email });
      toast.success('Manager assigned');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="section-title text-xl">Manage theatres</h2>
        <button onClick={() => setShowForm(true)} className="btn-primary">+ Add theatre</button>
      </div>

      {!theatres ? (
        <LoadingScreen />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-white/40">
                <th className="p-3">Theatre</th>
                <th className="p-3">City</th>
                <th className="p-3">Screens</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {theatres.map((t) => (
                <tr key={t.theatre_id} className="border-b border-white/5 hover:bg-white/[0.02]">
                  <td className="p-3">
                    <div className="font-medium text-white">{t.name}</div>
                    <div className="text-xs text-white/40">{t.address}</div>
                  </td>
                  <td className="p-3">{t.city}</td>
                  <td className="p-3">{t.screens_count}</td>
                  <td className="p-3 text-right">
                    <button onClick={() => assignManager(t.theatre_id)} className="btn-ghost !px-3 !py-1 !text-xs">
                      Assign manager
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
          <form onSubmit={save} className="card w-full max-w-lg p-6 space-y-4 my-8">
            <h3 className="section-title text-xl">Add theatre</h3>
            <div>
              <label className="label">Name</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" />
            </div>
            <div>
              <label className="label">Address</label>
              <input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">City</label>
                <input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="input" />
              </div>
              <div>
                <label className="label">Pincode</label>
                <input value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} className="input" />
              </div>
            </div>
            <div>
              <label className="label">Phone</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input" />
            </div>
            <div>
              <label className="label">Amenities (comma separated)</label>
              <input value={form.amenities} onChange={(e) => setForm({ ...form, amenities: e.target.value })} className="input" placeholder="Parking, Dolby Atmos, Recliner" />
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="btn-ghost">Cancel</button>
              <button className="btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Create theatre'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}