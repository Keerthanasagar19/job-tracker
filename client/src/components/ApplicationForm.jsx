import { useState } from 'react';
import { STATUSES } from '../constants';

const toDateInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10));

export default function ApplicationForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    company: initial?.company || '',
    role: initial?.role || '',
    status: initial?.status || 'Applied',
    location: initial?.location || '',
    jobUrl: initial?.jobUrl || '',
    notes: initial?.notes || '',
    appliedDate: toDateInput(initial?.appliedDate),
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setFieldErrors({}); setBusy(true);
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err.message);
      setFieldErrors(Object.fromEntries((err.errors || []).map((x) => [x.field, x.message])));
      setBusy(false);
    }
  };

  const field = (name, label, props = {}) => (
    <label>{label}
      <input name={name} value={form[name]} onChange={onChange} {...props} />
      {fieldErrors[name] && <span className="field-error">{fieldErrors[name]}</span>}
    </label>
  );

  return (
    <div className="modal-backdrop">
      <form className="card modal" onSubmit={submit} noValidate>
        <h2>{initial ? 'Edit application' : 'New application'}</h2>
        {error && <div className="alert">{error}</div>}
        {field('company', 'Company *')}
        {field('role', 'Role *')}
        <label>Status
          <select name="status" value={form.status} onChange={onChange}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        {field('location', 'Location')}
        {field('jobUrl', 'Job URL', { placeholder: 'https://…' })}
        {field('appliedDate', 'Applied date', { type: 'date' })}
        <label>Notes
          <textarea name="notes" rows="3" value={form.notes} onChange={onChange} />
          {fieldErrors.notes && <span className="field-error">{fieldErrors.notes}</span>}
        </label>
        <div className="row end">
          <button type="button" className="btn" onClick={onCancel}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </div>
  );
}
