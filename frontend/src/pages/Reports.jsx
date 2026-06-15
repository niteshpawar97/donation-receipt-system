import React, { useState } from 'react';
import api from '../api';
import Loader from '../components/Loader';

const inr = (n) => '₹ ' + Number(n || 0).toLocaleString('en-IN');
const today = () => new Date().toISOString().slice(0, 10);
const thisMonth = () => new Date().toISOString().slice(0, 7);

export default function Reports() {
  const [type, setType] = useState('daily');
  const [date, setDate] = useState(today());
  const [month, setMonth] = useState(thisMonth());
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(today());
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  const params = () => {
    if (type === 'daily') return { type, date };
    if (type === 'monthly') return { type, month };
    return { type: 'range', from, to };
  };

  const run = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/reports', { params: params() });
      setReport(data);
    } finally {
      setLoading(false);
    }
  };

  const exportExcel = async () => {
    setExporting(true);
    try {
      const res = await api.get('/reports/export', { params: params(), responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'donation-report.xlsx';
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div>
      <h3 className="section-title mb-3">रिपोर्ट (Reports)</h3>

      <div className="card shadow-sm p-3 mb-3">
        <div className="row g-3 align-items-end">
          <div className="col-md-3">
            <label className="form-label fw-semibold">रिपोर्ट प्रकार</label>
            <select className="form-select form-select-lg" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="daily">दैनिक (Daily)</option>
              <option value="monthly">मासिक (Monthly)</option>
              <option value="range">दिनांक अनुसार (Date-wise)</option>
            </select>
          </div>

          {type === 'daily' && (
            <div className="col-md-3">
              <label className="form-label fw-semibold">दिनांक</label>
              <input type="date" className="form-control form-control-lg" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          )}
          {type === 'monthly' && (
            <div className="col-md-3">
              <label className="form-label fw-semibold">माह</label>
              <input type="month" className="form-control form-control-lg" value={month} onChange={(e) => setMonth(e.target.value)} />
            </div>
          )}
          {type === 'range' && (
            <>
              <div className="col-md-3">
                <label className="form-label fw-semibold">से (From)</label>
                <input type="date" className="form-control form-control-lg" value={from} onChange={(e) => setFrom(e.target.value)} />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">तक (To)</label>
                <input type="date" className="form-control form-control-lg" value={to} onChange={(e) => setTo(e.target.value)} />
              </div>
            </>
          )}

          <div className="col-auto">
            <button className="btn btn-maroon btn-lg-app" onClick={run} disabled={loading}>
              {loading ? 'लोड हो रहा है...' : 'रिपोर्ट देखें'}
            </button>
          </div>
          <div className="col-auto">
            <button className="btn btn-gold btn-lg-app" onClick={exportExcel} disabled={exporting}>
              {exporting ? 'एक्सपोर्ट हो रहा है...' : '⬇ Excel एक्सपोर्ट'}
            </button>
          </div>
        </div>
      </div>

      {loading && (
        <div className="card shadow-sm p-3"><Loader text="रिपोर्ट तैयार हो रही है..." /></div>
      )}

      {!loading && report && (
        <div className="card shadow-sm p-3">
          <div className="row mb-3">
            <div className="col-md-4">
              <div className="card stat-card c1 p-3">
                <div>कुल राशि</div>
                <div className="stat-value">{inr(report.total)}</div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card stat-card c3 p-3">
                <div>कुल रसीदें</div>
                <div className="stat-value">{report.count}</div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card stat-card c2 p-3">
                <div>भुगतान विवरण</div>
                <div style={{ fontSize: '0.9rem' }}>
                  {Object.entries(report.byMode).map(([k, v]) => (
                    <div key={k}>{k}: {inr(v)}</div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-striped align-middle">
              <thead className="table-light">
                <tr>
                  <th>रसीद नं.</th>
                  <th>दिनांक</th>
                  <th>दानदाता</th>
                  <th>मोबाइल</th>
                  <th className="text-end">राशि</th>
                  <th>भुगतान</th>
                  <th>उद्देश्य</th>
                </tr>
              </thead>
              <tbody>
                {report.rows.map((r) => (
                  <tr key={r.receiptNo}>
                    <td className="fw-bold text-maroon">#{r.receiptNo}</td>
                    <td>{r.receiptDate}</td>
                    <td>{r.donorName}</td>
                    <td>{r.donorMobile}</td>
                    <td className="text-end">{inr(r.amount)}</td>
                    <td>{r.paymentMode}</td>
                    <td>{r.purpose}</td>
                  </tr>
                ))}
                {report.rows.length === 0 && (
                  <tr><td colSpan="7" className="text-center text-muted py-3">कोई रिकॉर्ड नहीं</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
