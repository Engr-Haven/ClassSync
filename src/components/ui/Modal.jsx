import { useEffect, useRef } from 'react';

let openModalCount = 0;

export default function Modal({ isOpen, onClose, title, children, maxWidth = '520px', fullScreen = false }) {
  const backdropRef = useRef(null);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // Lock body scroll (ref-counted so nested modals work correctly)
  useEffect(() => {
    if (!isOpen) return;
    openModalCount += 1;
    document.body.style.overflow = 'hidden';
    return () => {
      openModalCount -= 1;
      if (openModalCount === 0) document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      ref={backdropRef}
      className="modal-backdrop"
      onClick={(e) => { if (e.target === backdropRef.current) onClose(); }}
    >
      <div className={`modal-content${fullScreen ? ' full-screen' : ''}`} style={{ maxWidth: fullScreen ? '100%' : maxWidth }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0.875rem 1.5rem',
          borderBottom: '1px solid var(--color-border)',
        }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-text)' }}>
            {title}
          </h2>
          <button
            onClick={onClose}
            className="btn btn-ghost btn-icon"
            aria-label="Close"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        {/* Body */}
        {/* Body — grows naturally; the backdrop handles scrolling */}
        <div style={{ padding: '1rem 1.5rem 1.5rem', flex: 1 }}>
          {children}
        </div>
      </div>
    </div>
  );
}
