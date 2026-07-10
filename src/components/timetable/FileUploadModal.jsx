import { useState, useRef } from 'react';
import Modal from '../ui/Modal';
import Spinner from '../ui/Spinner';
import ConfirmDialog, { useConfirm } from '../ui/ConfirmDialog';
import { useTimetable } from '../../context/TimetableContext';
import { useToast } from '../ui/Toast';
import { extractTextFromFile, parseTimetableText } from '../../utils/timetableParser';
import { formatTime, DAYS_SHORT } from '../../utils/dateHelpers';

export default function FileUploadModal({ isOpen, onClose }) {
  const { classes, bulkImport, clearAll } = useTimetable();
  const { addToast } = useToast();
  const [confirmProps, askConfirm] = useConfirm();
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [parsed, setParsed] = useState(null);
  const [dragOver, setDragOver] = useState(false);

  const existingCount = classes.length;

  const reset = () => {
    setFile(null);
    setParsed(null);
    setParsing(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFile = (f) => {
    const ext = f.name.split('.').pop().toLowerCase();
    if (!['pdf', 'docx'].includes(ext)) {
      addToast('Please upload a PDF or DOCX file.', 'error');
      return;
    }
    setFile(f);
    setParsed(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleParse = async () => {
    if (!file) return;
    setParsing(true);
    try {
      const text = await extractTextFromFile(file);
      const classes_ = parseTimetableText(text);
      if (classes_.length === 0) {
        addToast('Could not detect any classes in the file. Check the format and try again.', 'warning');
      }
      setParsed(classes_);
    } catch (err) {
      addToast(err.message || 'Failed to parse file.', 'error');
    } finally {
      setParsing(false);
    }
  };

  const handleImport = () => {
    if (!parsed || parsed.length === 0) return;
    bulkImport(parsed);
    addToast(`Imported ${parsed.length} class${parsed.length > 1 ? 'es' : ''} from ${file.name}.`, 'success');
    handleClose();
  };

  const handleImportClear = async () => {
    if (!parsed || parsed.length === 0) return;
    const ok = await askConfirm({
      title: 'Replace timetable?',
      message: `This will replace all ${existingCount} existing class${existingCount > 1 ? 'es' : ''} with ${parsed.length} from this file. This cannot be undone.`,
      confirmLabel: 'Replace',
      danger: true,
    });
    if (!ok) return;
    clearAll();
    bulkImport(parsed);
    addToast(`Replaced timetable with ${parsed.length} class${parsed.length > 1 ? 'es' : ''} from ${file.name}.`, 'success');
    handleClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Upload Timetable" maxWidth="640px">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

        {/* Drop zone */}
        {!parsed && (
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: `2px dashed ${dragOver ? 'var(--color-primary)' : 'var(--color-border-light)'}`,
              borderRadius: 'var(--radius-lg)',
              padding: '2.5rem 1.5rem',
              textAlign: 'center',
              cursor: 'pointer',
              background: dragOver ? 'rgba(99,102,241,0.06)' : 'transparent',
              transition: 'all var(--transition-fast)',
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx"
              style={{ display: 'none' }}
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
            />
            <div style={{
              width: 48, height: 48,
              borderRadius: 'var(--radius-md)',
              background: 'rgba(99,102,241,0.1)',
              border: '1px solid rgba(99,102,241,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 1rem',
              color: 'var(--color-primary-light)',
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="12" y1="18" x2="12" y2="12" /><line x1="9" y1="15" x2="15" y2="15" />
              </svg>
            </div>
            <p style={{ fontWeight: 600, color: 'var(--color-text)', marginBottom: '0.3rem' }}>
              {file ? file.name : 'Drop your timetable here, or click to browse'}
            </p>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
              Supports PDF and Word (.docx) files
            </p>
            {file && (
              <div style={{ marginTop: '0.75rem' }}>
                <span className="badge badge-primary">{(file.size / 1024).toFixed(1)} KB</span>
              </div>
            )}
          </div>
        )}

        {/* Parse button */}
        {file && !parsed && !parsing && (
          <button
            id="parse-file-btn"
            className="btn btn-primary btn-lg"
            onClick={handleParse}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
            Parse Timetable
          </button>
        )}

        {/* Parsing spinner */}
        {parsing && (
          <div style={{ textAlign: 'center', padding: '1rem' }}>
            <Spinner size={32} />
            <p style={{ marginTop: '0.75rem', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
              Extracting text and detecting classes…
            </p>
          </div>
        )}

        {/* Preview */}
        {parsed && (
          <>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '0.75rem 1rem',
              background: 'var(--color-success-dim)',
              border: '1px solid rgba(16,185,129,0.2)',
              borderRadius: 'var(--radius-md)',
            }}>
              <div>
                <p style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-success)' }}>
                  {parsed.length} class{parsed.length !== 1 ? 'es' : ''} detected
                </p>
                <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                  {file.name}
                </p>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={reset}>
                Choose different file
              </button>
            </div>

            {/* Preview table */}
            <div style={{ maxHeight: 320, overflow: 'auto', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                <thead>
                  <tr style={{ background: 'var(--color-surface)', position: 'sticky', top: 0 }}>
                    {['Day', 'Time', 'Code', 'Subject', 'Location'].map(h => (
                      <th key={h} style={{ padding: '0.6rem 0.75rem', textAlign: 'left', fontWeight: 700, color: 'var(--color-text-muted)', borderBottom: '1px solid var(--color-border)', whiteSpace: 'nowrap' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {parsed.map((cls, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--color-border)', background: i % 2 === 0 ? 'transparent' : 'var(--color-surface)' }}>
                      <td style={{ padding: '0.6rem 0.75rem', fontWeight: 600, color: cls.color }}>
                        {DAYS_SHORT[['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'].indexOf(cls.dayOfWeek)] || cls.dayOfWeek}
                      </td>
                      <td style={{ padding: '0.6rem 0.75rem', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                        {formatTime(cls.startTime)} – {formatTime(cls.endTime)}
                      </td>
                      <td style={{ padding: '0.6rem 0.75rem', fontWeight: 700 }}>{cls.code}</td>
                      <td style={{ padding: '0.6rem 0.75rem' }}>{cls.name}</td>
                      <td style={{ padding: '0.6rem 0.75rem', color: 'var(--color-text-muted)' }}>{cls.location}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {parsed.length === 0 && (
              <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                No classes could be detected. The file format may not be supported.
              </div>
            )}

            {/* Import actions */}
            {parsed.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <button
                  id="import-classes-btn"
                  className="btn btn-primary btn-lg"
                  onClick={handleImport}
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  Import {parsed.length} class{parsed.length !== 1 ? 'es' : ''}
                  {existingCount > 0 ? ` (add to ${existingCount} existing)` : ''}
                </button>

                {existingCount > 0 && (
                  <button
                    id="import-replace-btn"
                    className="btn btn-secondary"
                    onClick={handleImportClear}
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                    </svg>
                    Replace existing timetable
                  </button>
                )}
              </div>
            )}
          </>
        )}

        {/* Info note */}
        <p style={{ fontSize: '0.78rem', color: 'var(--color-text-faint)', lineHeight: 1.5 }}>
          <strong>Tip:</strong> The parser works best with table-format timetables (days as columns, times as rows).
          After importing, you can edit or delete individual classes in the grid view.
        </p>
      </div>
      <ConfirmDialog {...confirmProps} />
    </Modal>
  );
}
