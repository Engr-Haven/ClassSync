import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import Modal from '../ui/Modal';
import { CLASS_COLORS, DAYS_FULL } from '../../utils/dateHelpers';

/**
 * @type {{
 *   name: string;
 *   code: string;
 *   dayOfWeek: 'MONDAY'|'TUESDAY'|'WEDNESDAY'|'THURSDAY'|'FRIDAY'|'SATURDAY'|'SUNDAY';
 *   startTime: string;
 *   endTime: string;
 *   location: string;
 *   lecturer: string;
 *   color: string;
 * }}
 */
const EMPTY_FORM = {
  name: '', code: '', dayOfWeek: 'MONDAY',
  startTime: '08:00', endTime: '10:00',
  location: '', lecturer: '', color: CLASS_COLORS[0].hex,
};

export default function AddClassModal({ isOpen, onClose, onSave, editClass = null, defaultDay = 'MONDAY' }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editClass) {
      setForm({ ...EMPTY_FORM, ...editClass }); // eslint-disable-line react-hooks/set-state-in-effect
    } else {
      setForm({ ...EMPTY_FORM, dayOfWeek: defaultDay || EMPTY_FORM.dayOfWeek });
    }
    setErrors({});
  }, [editClass, isOpen, defaultDay]);

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Subject name is required';
    if (!form.startTime) errs.startTime = 'Start time required';
    if (!form.endTime) errs.endTime = 'End time required';
    if (form.startTime && form.endTime && form.startTime >= form.endTime)
      errs.endTime = 'End time must be after start time';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const cls = {
      ...form,
      id: editClass?.id || uuidv4(),
      calendarEventId: editClass?.calendarEventId || null,
    };
    onSave(cls);
    onClose();
  };

  const fieldStyle = (errKey) => ({
    ...(!errors[errKey] ? {} : { borderColor: 'var(--color-error)', boxShadow: '0 0 0 3px rgba(239,68,68,0.12)' })
  });

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editClass ? 'Edit Class' : 'Add New Class'}
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minHeight: '100%' }}>

        {/* Subject Name */}
        <div className="form-group">
          <label className="form-label">Subject Name *</label>
          <input id="class-name-input" className="form-input" placeholder="e.g. Introduction to Programming" value={form.name} onChange={set('name')} style={fieldStyle('name')} />
          {errors.name && <span style={{ fontSize: '0.775rem', color: 'var(--color-error)' }}>{errors.name}</span>}
        </div>

        {/* Code & Day — Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div className="form-group">
            <label className="form-label">Course Code</label>
            <input id="class-code-input" className="form-input" placeholder="e.g. CSC101" value={form.code} onChange={set('code')} />
          </div>
          <div className="form-group">
            <label className="form-label">Day of Week *</label>
            <select id="class-day-select" className="form-input form-select" value={form.dayOfWeek} onChange={set('dayOfWeek')}>
              {DAYS_FULL.map((d, i) => (
                <option key={d} value={['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'][i]}>{d}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Times — Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div className="form-group">
            <label className="form-label">Start Time *</label>
            <input id="class-start-input" type="time" className="form-input" value={form.startTime} onChange={set('startTime')} style={fieldStyle('startTime')} />
            {errors.startTime && <span style={{ fontSize: '0.775rem', color: 'var(--color-error)' }}>{errors.startTime}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">End Time *</label>
            <input id="class-end-input" type="time" className="form-input" value={form.endTime} onChange={set('endTime')} style={fieldStyle('endTime')} />
            {errors.endTime && <span style={{ fontSize: '0.775rem', color: 'var(--color-error)' }}>{errors.endTime}</span>}
          </div>
        </div>

        {/* Location & Lecturer */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div className="form-group">
            <label className="form-label">Location</label>
            <input id="class-location-input" className="form-input" placeholder="e.g. Room 204" value={form.location} onChange={set('location')} />
          </div>
          <div className="form-group">
            <label className="form-label">Lecturer</label>
            <input id="class-lecturer-input" className="form-input" placeholder="e.g. Dr. Smith" value={form.lecturer} onChange={set('lecturer')} />
          </div>
        </div>

        {/* Color Picker */}
        <div className="form-group">
          <label className="form-label">Event Color</label>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
            {CLASS_COLORS.map(c => (
              <button
                key={c.hex}
                type="button"
                title={c.label}
                className={`color-swatch${form.color === c.hex ? ' selected' : ''}`}
                style={{ background: c.hex, color: c.hex }}
                onClick={() => setForm(f => ({ ...f, color: c.hex }))}
                aria-label={`Color: ${c.label}`}
              />
            ))}
          </div>
        </div>

        {/* Preview strip */}
        <div style={{
          background: form.color + '20',
          border: `1.5px solid ${form.color}40`,
          borderLeft: `4px solid ${form.color}`,
          borderRadius: 'var(--radius-md)',
          padding: '0.5rem 0.75rem',
        }}>
          <p style={{ fontWeight: 700, fontSize: '0.875rem', color: form.color }}>
            {form.code && `${form.code} — `}{form.name || 'Subject Name'}
          </p>
          <p style={{ fontSize: '0.775rem', color: 'var(--color-text-muted)', marginTop: '2px' }}>
            {form.dayOfWeek} &bull; {form.startTime} – {form.endTime}
            {form.location && ` &bull; ${form.location}`}
          </p>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button id="save-class-btn" type="submit" className="btn btn-primary">
            {editClass ? 'Save Changes' : 'Add Class'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
