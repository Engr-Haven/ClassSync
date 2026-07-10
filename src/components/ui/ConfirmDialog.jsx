/* eslint-disable react-refresh/only-export-components */
/**
 * ConfirmDialog — themed replacement for window.confirm().
 *
 * Usage:
 *   const [confirmProps, askConfirm] = useConfirm();
 *   ...
 *   <ConfirmDialog {...confirmProps} />
 *   ...
 *   const ok = await askConfirm({ title: '…', message: '…', confirmLabel: 'Delete', danger: true });
 *   if (ok) { … }
 */
import { useCallback, useRef, useState } from 'react';
import Modal from './Modal';

/**
 * @returns {[any, (options: { title?: string; message?: string; confirmLabel?: string; danger?: boolean }) => Promise<boolean>]}
 */
export function useConfirm() {
  const [open, setOpen] = useState(false);
  const [opts, setOpts] = useState({ title: 'Confirm', message: '', confirmLabel: 'Confirm', danger: false });
  const resolveRef = useRef(null);

  const askConfirm = useCallback((options) => {
    setOpts({ title: 'Confirm', message: '', confirmLabel: 'Confirm', danger: false, ...options });
    setOpen(true);
    return new Promise((resolve) => { resolveRef.current = resolve; });
  }, []);

  const handleConfirm = useCallback(() => {
    setOpen(false);
    resolveRef.current?.(true);
  }, []);

  const handleCancel = useCallback(() => {
    setOpen(false);
    resolveRef.current?.(false);
  }, []);

  const dialogProps = { isOpen: open, onConfirm: handleConfirm, onCancel: handleCancel, ...opts };
  return [dialogProps, askConfirm];
}

export default function ConfirmDialog({ isOpen, title, message, confirmLabel = 'Confirm', danger = false, onConfirm, onCancel }) {
  return (
    <Modal isOpen={isOpen} onClose={onCancel} title={title} maxWidth="420px">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.6, fontSize: '0.9rem' }}>
          {message}
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button
            id="confirm-dialog-cancel-btn"
            className="btn btn-secondary"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            id="confirm-dialog-confirm-btn"
            className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}
            onClick={onConfirm}
            autoFocus
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
