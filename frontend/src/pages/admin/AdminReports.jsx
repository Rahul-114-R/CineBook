import { useEffect, useState } from 'react';
import api from '../../services/api';
import LoadingScreen from '../../components/LoadingScreen';

export default function AdminReports() {
  const [type, setType] = useState('revenue');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [theatreId, setTheatreId] = useState('');
  const [theatres, setTheatres] = useState([]);
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/admin/theatres').then(({ data }) => setTheatres(data.data.theatres || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setData(null);
    const params = {};
    if (from) params.from = from;
    if (to) params.to = to;
    if (theatreId) params.theatreId = theatreId;

    const url =
      type === 'revenue' ? '/reports/revenue' :
      type === 'occupancy' ? '/reports/occupancy' :
      type === 'popularity' ? '/reports/movie-popularity' :
      '/reports/booking';

    api.get(url, { params }).then(({ data }) => setData(data.data.report || [])).catch(() => setData([]));
  }, [type, from, to, theatreId]);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-xl border border-white/10 bg-midnight-900 p-1">
          {['revenue', 'booking', 'occupancy', 'popularity'].map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`px-3 py-2 rounded-lg text-sm font-semibold capitalize transition ${
                type === t ? 'bg-cine-gold text-midnight-950' : 'text-white/60 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="input max-w-[150px] !py-2" title="From" />
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="input max-w-[150px] !py-2" title="To" />

        {theatres.length > 0 && (
          <select value={theatreId} onChange={(e) => setTheatreId(e.target.value)} className="input max-w-[200px] !py-2">
            <option value="">All theatres</option>
            {theatres.map((t) => (
              <option key={t.theatre_id} value={t.theatre_id}>{t.name}</option>
            ))}
          </select>
        )}
      </div>

      {!data ? (
        <LoadingScreen />
      ) : data.length === 0 ? (
        <p className="text-white/40">No data for this report.</p>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-white/40">
                {Object.keys(data[0]).map((k) => (
                  <th key={k} className="p-3">{k.replace(/_/g, ' ')}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i} className="border-b border-white/5">
                  {Object.values(row).map((v, j) => (
                    <td key={j} className="p-3">
                      {v === null ? '—' : typeof v === 'number' ? (j === Object.values(row).length ? v : /amount|revenue|price|total/.test(Object.keys(row)[j]) ? `₹${Number(v).toLocaleString()}` : v) : String(v)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}