import React from 'react';

// Windowed pagination control.
// Props: page, totalPages, total, limit, onChange(page)
export default function Pagination({ page, totalPages, total, limit, onChange }) {
  if (!totalPages || totalPages <= 1) {
    // Still show the summary line when there is data on a single page.
    if (!total) return null;
    return (
      <div className="text-muted small mt-2">कुल {total} रिकॉर्ड</div>
    );
  }

  // Build a compact list of page numbers around the current page.
  const windowSize = 1; // pages shown either side of current
  const pages = [];
  const push = (p) => pages.push(p);

  push(1);
  const start = Math.max(2, page - windowSize);
  const end = Math.min(totalPages - 1, page + windowSize);
  if (start > 2) push('…');
  for (let p = start; p <= end; p++) push(p);
  if (end < totalPages - 1) push('…');
  if (totalPages > 1) push(totalPages);

  const from = (page - 1) * limit + 1;
  const to = Math.min(total, page * limit);

  return (
    <div className="d-flex flex-wrap justify-content-between align-items-center mt-3 gap-2">
      <div className="text-muted small">
        {from}–{to} / कुल {total} रिकॉर्ड
      </div>
      <nav>
        <ul className="pagination pagination-sm mb-0 flex-wrap">
          <li className={`page-item ${page <= 1 ? 'disabled' : ''}`}>
            <button className="page-link" onClick={() => onChange(page - 1)}>‹ पिछला</button>
          </li>
          {pages.map((p, i) =>
            p === '…' ? (
              <li key={`e${i}`} className="page-item disabled">
                <span className="page-link">…</span>
              </li>
            ) : (
              <li key={p} className={`page-item ${p === page ? 'active' : ''}`}>
                <button className="page-link" onClick={() => onChange(p)}>{p}</button>
              </li>
            )
          )}
          <li className={`page-item ${page >= totalPages ? 'disabled' : ''}`}>
            <button className="page-link" onClick={() => onChange(page + 1)}>अगला ›</button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
