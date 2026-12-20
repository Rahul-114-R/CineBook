import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../components/Toast';
import LoadingScreen from '../../components/LoadingScreen';

const empty = {
  code: '',
  description: '',
  discount_type: 'PERCENTAGE',
  discount_value: '',
  min_booking_amount: '',
  max_discount: '',
  valid_until: '',
  usage_limit: '',
  is_active: true,
};

export default function AdminCoupons() {
  const toast = useToast();
  const [coupons, setCoupons] = useState(null);
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = () => {
    api.get('/coupons/admin').then(({ data }) => setCoupons(data.data.coupons)).catch(() => setCoupons([]));
  };

  useEffect(load, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        ...form,
        discount_value: Number(form.discount_value),
        min_booking_amount: form.min_booking_amount === '' ? 0 : Number(form.min_booking_amount),
        max_discount: form.max_discount === '' ? null : Number(form.max_discount),
        usage_limit: form.usage_limit === '' ? null : Number(form.usage_limit),
        is_active: form.is_active,
      };
      if (editing) {
        await api.put(`/coupons/${editing}`, payload);
        toast.success('Coupon updated');
      } else {
        await api.post('/coupons', payload);
        toast.success('Coupon created');
      }
      setForm(empty);
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (c) => {
    try {
      await api.patch(`/coupons/${c.coupon_id}/toggle`, { is_active: !c.is_active });
      toast.success(c.is_active ? 'Coupon deactivated' : 'Coupon activated');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete coupon ${c.code}?`)) return;
    try {
      await api.delete(`/coupons/${c.coupon_id}`);
      toast.success('Coupon deleted');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const edit = (c) => {
    setEditing(c.coupon_id);
    setForm({
      code: c.code,
      description: c.description || '',
      discount_type: c.discount_type,
      discount_value: c.discount_value,
      min_booking_amount: c.min_booking_amount ?? '',
      max_discount: c.max_discount ?? '',
      valid_until: (c.valid_until || '').slice(0, 10),
      usage_limit: c.usage_limit ?? '',
      is_active: !!c.is_active,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div>
      {/* Create / Edit form */}
      <div className="card mb-6 p-5">
        <h2 className="font-display mb-4 text-xl font-bold tracking-wide text-white">
          {editing ? `Edit coupon #${editing}` : 'Create a new coupon'}
        </h2>
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="label">Code</label>
            <input required value={form.code} onChange={set('code')} className="input uppercase" placeholder="BONUS50" />
          </div>
          <div className="sm:col-span-2 lg:col-span-2">
            <label className="label">Description</label>
            <input value={form.description} onChange={set('description')} className="input" placeholder="Flat 50 off weekend shows" />
          </div>
          <div>
            <label className="label">Type</label>
            <select value={form.discount_type} onChange={set('discount_type')} className="input">
              <option value="PERCENTAGE">Percentage %</option>
              <option value="FIXED">Fixed ₹</option>
            </select>
          </div>
          <div>
            <label className="label">Value</label>
            <input required type="number" min="1" value={form.discount_value} onChange={set('discount_value')} className="input" placeholder="10 or 50" />
          </div>
          <div>
            <label className="label">Min booking (₹)</label>
            <input type="number" min="0" value={form.min_booking_amount} onChange={set('min_booking_amount')} className="input" placeholder="300" />
          </div>
          <div>
            <label className="label">Max discount (₹) — % only</label>
            <input type="number" min="0" value={form.max_discount} onChange={set('max_discount')} className="input" placeholder="100" />
          </div>
          <div>
            <label className="label">Valid until</label>
            <input required type="date" value={form.valid_until} onChange={set('valid_until')} className="input" />
          </div>
          <div>
            <label className="label">Usage limit</label>
            <input type="number" min="1" value={form.usage_limit} onChange={set('usage_limit')} className="input" placeholder="Unlimited" />
          </div>
          <label className="flex items-center gap-2 text-sm text-white/70 sm:col-span-2">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="accent-cine-gold h-4 w-4"
            />
            Active immediately
          </label>
          <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
            <button type="submit" className="btn-primary" disabled={busy}>
              {busy ? 'Saving…' : editing ? 'Update coupon' : 'Create coupon'}
            </button>
            {editing && (
              <button
                type="button"
                className="btn-dark"
                onClick={() => {
                  setEditing(null);
                  setForm(empty);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Coupon list */}
      {!coupons ? (
        <LoadingScreen />
      ) : coupons.length === 0 ? (
        <p className="text-white/40">No coupons yet. Create one above.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {coupons.map((c) => (
            <div
              key={c.coupon_id}
              className={`card p-4 ${c.is_active ? '' : 'opacity-60'}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-bold tracking-widest text-cine-gold">{c.code}</span>
                <span
                  className={`chip ${
                    c.is_active ? 'bg-emerald-500/15 text-emerald-400' : 'bg-white/10 text-white/40'
                  }`}
                >
                  {c.is_active ? 'Active' : 'Paused'}
                </span>
              </div>
              <p className="mt-1 text-xs text-white/50 truncate">{c.description}</p>
              <p className="mt-2 text-xs text-white/60">
                {c.discount_type === 'PERCENTAGE' ? `${c.discount_value}% off` : `₹${c.discount_value} off`}
                {c.min_booking_amount > 0 ? ` · min ₹${c.min_booking_amount}` : ''}
                {c.max_discount ? ` · cap ₹${c.max_discount}` : ''}
              </p>
              <p className="mt-1 text-[11px] text-white/35">
                Valid till {String(c.valid_until).slice(0, 10)} · used {c.times_used || 0}
                {c.usage_limit ? ` / ${c.usage_limit}` : ''}
              </p>
              <div className="mt-3 flex gap-2">
                <button onClick={() => edit(c)} className="btn-ghost !px-3 !py-1 !text-[11px]">Edit</button>
                <button onClick={() => toggle(c)} className="btn-dark !px-3 !py-1 !text-[11px]">
                  {c.is_active ? 'Pause' : 'Activate'}
                </button>
                <button onClick={() => remove(c)} className="btn-danger !px-3 !py-1 !text-[11px]">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}