import { useState } from 'react';
import Modal from '../common/Modal';
import { api } from '../../services/api';

const POND_TYPES = ['Urban Pond', 'Village Pond', 'Irrigation Tank', 'Temple Pond'];

const empty = {
  name: '', pondId: '', location: '', latitude: '', longitude: '',
  district: '', state: 'Tamil Nadu', panchayat: '', pondType: POND_TYPES[0],
  responsibleAuthority: '', installationDate: new Date().toISOString().slice(0, 10),
};

export default function AddPondModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const pond = await api.createPond(form);
      onCreated(pond);
      setForm(empty);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not create pond');
    } finally {
      setSaving(false);
    }
  }

  const field = (label, node) => (
    <div>
      <label className="block text-xs font-semibold text-ink-soft mb-1.5">{label}</label>
      {node}
    </div>
  );
  const inputCls = 'w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600';

  return (
    <Modal open={open} onClose={onClose} title="Add Pond" width="max-w-2xl">
      <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
        {field('Pond Name', <input required className={inputCls} value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Periya Kulam" />)}
        {field('Pond ID', <input required className={inputCls} value={form.pondId} onChange={(e) => set('pondId', e.target.value)} placeholder="PND-011" />)}
        {field('Location', <input required className={inputCls} value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="Area, city" />)}
        {field('Pond Type', (
          <select className={inputCls} value={form.pondType} onChange={(e) => set('pondType', e.target.value)}>
            {POND_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        ))}
        {field('Latitude', <input type="number" step="any" className={inputCls} value={form.latitude} onChange={(e) => set('latitude', e.target.value)} placeholder="9.9252" />)}
        {field('Longitude', <input type="number" step="any" className={inputCls} value={form.longitude} onChange={(e) => set('longitude', e.target.value)} placeholder="78.1198" />)}
        {field('District', <input required className={inputCls} value={form.district} onChange={(e) => set('district', e.target.value)} />)}
        {field('State', <input required className={inputCls} value={form.state} onChange={(e) => set('state', e.target.value)} />)}
        {field('Panchayat / ULB', <input className={inputCls} value={form.panchayat} onChange={(e) => set('panchayat', e.target.value)} />)}
        {field('Responsible Authority', <input className={inputCls} value={form.responsibleAuthority} onChange={(e) => set('responsibleAuthority', e.target.value)} placeholder="e.g. Panchayat Water Committee" />)}
        {field('Installation Date', <input type="date" className={inputCls} value={form.installationDate} onChange={(e) => set('installationDate', e.target.value)} />)}

        {error && <p className="sm:col-span-2 text-sm text-crimson-600 bg-crimson-100 rounded-lg px-3 py-2">{error}</p>}

        <div className="sm:col-span-2 flex items-center justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink-soft hover:bg-paper">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60">
            {saving ? 'Adding…' : 'Add Pond'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
