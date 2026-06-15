import React from 'react';

// Maroon spinner. Pass `text` for a label and `small` for an inline size.
export default function Loader({ text = 'लोड हो रहा है...', small = false }) {
  return (
    <div className={`d-flex flex-column align-items-center justify-content-center text-maroon ${small ? 'py-2' : 'py-5'}`}>
      <div
        className={`spinner-border ${small ? 'spinner-border-sm' : ''}`}
        style={{ color: 'var(--maroon)' }}
        role="status"
      >
        <span className="visually-hidden">Loading...</span>
      </div>
      {text && <div className="mt-2 fw-semibold">{text}</div>}
    </div>
  );
}
