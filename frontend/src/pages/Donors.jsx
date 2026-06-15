import React, { useEffect, useState } from 'react';
import api from '../api';
import Loader from '../components/Loader';
import Pagination from '../components/Pagination';

const inr = (n) => '₹ ' + Number(n || 0).toLocaleString('en-IN');
const PAGE_SIZE = 10;

export default function Donors() {
  const [donors, setDonors] = useState([]);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/donors', { params: { search: query, page, limit: PAGE_SIZE } })
      .then(({ data }) => {
        if (!active) return;
        setDonors(data.rows);
        setMeta({ total: data.total, totalPages: data.totalPages });
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [query, page]);

  const onSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setQuery(search);
  };

  return (
    <div>
      <h3 className="section-title mb-3">दानदाता सूची (Donor List)</h3>
      <form className="row g-2 mb-3" onSubmit={onSearch}>
        <div className="col">
          <input
            className="form-control form-control-lg"
            placeholder="नाम या मोबाइल से खोजें..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="col-auto">
          <button className="btn btn-maroon btn-lg-app">खोजें</button>
        </div>
      </form>

      <div className="card shadow-sm p-3">
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>नाम</th>
                <th>मोबाइल</th>
                <th>पता</th>
                <th className="text-center">रसीदें</th>
                <th className="text-end">कुल दान</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5"><Loader text="दानदाता लोड हो रहे हैं..." /></td></tr>
              ) : donors.length === 0 ? (
                <tr><td colSpan="5" className="text-center text-muted py-3">कोई दानदाता नहीं मिला</td></tr>
              ) : (
                donors.map((d) => (
                  <tr key={d.id}>
                    <td className="fw-semibold">{d.name}</td>
                    <td>{d.mobile}</td>
                    <td>{d.address}</td>
                    <td className="text-center">{d.totalReceipts}</td>
                    <td className="text-end fw-bold text-maroon">{inr(d.totalAmount)}</td>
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
