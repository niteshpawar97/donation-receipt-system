import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import Loader from '../components/Loader';
import Pagination from '../components/Pagination';

const inr = (n) => '₹ ' + Number(n || 0).toLocaleString('en-IN');
const PAGE_SIZE = 10;

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [receipts, setReceipts] = useState([]);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState(''); // the submitted search term
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true); // receipt list loading
  const navigate = useNavigate();

  const loadStats = async () => {
    const { data } = await api.get('/dashboard');
    setStats(data);
  };

  // Re-fetch whenever the page or the submitted query changes.
  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/receipts', { params: { search: query, page, limit: PAGE_SIZE } })
      .then(({ data }) => {
        if (!active) return;
        setReceipts(data.rows);
        setMeta({ total: data.total, totalPages: data.totalPages });
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [query, page]);

  useEffect(() => {
    loadStats();
  }, []);

  const onSearch = (e) => {
    e.preventDefault();
    setPage(1);        // reset to first page on a new search
    setQuery(search);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="section-title mb-0">डैशबोर्ड</h3>
        <button className="btn btn-maroon btn-lg-app" onClick={() => navigate('/new')}>
          + नई रसीद बनाएं
        </button>
      </div>

      {/* Stat cards */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="card stat-card c1 p-3">
            <div>कुल दान</div>
            <div className="stat-value">{stats ? inr(stats.totalAmount) : '…'}</div>
            <small>{stats ? stats.totalReceipts : 0} रसीदें</small>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="card stat-card c2 p-3">
            <div>आज का दान</div>
            <div className="stat-value">{stats ? inr(stats.todayAmount) : '…'}</div>
            <small>{stats ? stats.todayCount : 0} रसीदें</small>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="card stat-card c3 p-3">
            <div>इस माह का दान</div>
            <div className="stat-value">{stats ? inr(stats.monthAmount) : '…'}</div>
            <small>{stats ? stats.monthCount : 0} रसीदें</small>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="card stat-card c4 p-3">
            <div>कुल दानदाता</div>
            <div className="stat-value">{stats ? stats.totalDonors : '…'}</div>
            <small>पंजीकृत</small>
          </div>
        </div>
      </div>

      {/* Search + receipt list */}
      <div className="card shadow-sm p-3">
        <form className="row g-2 mb-3" onSubmit={onSearch}>
          <div className="col">
            <input
              className="form-control form-control-lg"
              placeholder="रसीद नं., नाम या मोबाइल से खोजें..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-auto">
            <button className="btn btn-maroon btn-lg-app">खोजें</button>
          </div>
        </form>

        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>रसीद नं.</th>
                <th>दिनांक</th>
                <th>दानदाता</th>
                <th>मोबाइल</th>
                <th className="text-end">राशि</th>
                <th>भुगतान</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7"><Loader text="रसीदें लोड हो रही हैं..." /></td></tr>
              ) : receipts.length === 0 ? (
                <tr><td colSpan="7" className="text-center text-muted py-3">कोई रसीद नहीं मिली</td></tr>
              ) : (
                receipts.map((r) => (
                  <tr key={r.id}>
                    <td className="fw-bold text-maroon">#{r.receiptNo}</td>
                    <td>{r.receiptDate}</td>
                    <td>{r.donorName}</td>
                    <td>{r.donorMobile}</td>
                    <td className="text-end">{inr(r.amount)}</td>
                    <td><span className="badge bg-secondary">{r.paymentMode}</span></td>
                    <td>
                      <button
                        className="btn btn-sm btn-gold"
                        onClick={() => navigate(`/receipt/${r.id}`)}
                      >
                        देखें / प्रिंट
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && (
          <Pagination
            page={page}
            totalPages={meta.totalPages}
            total={meta.total}
            limit={PAGE_SIZE}
            onChange={setPage}
          />
        )}
      </div>
    </div>
  );
}
