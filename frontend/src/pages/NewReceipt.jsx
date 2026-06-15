import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const today = () => new Date().toISOString().slice(0, 10);

export default function NewReceipt() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    receiptNo: '',
    receiptDate: today(),
    donorName: '',
    mobile: '',
    address: '',
    amount: '',
    purpose: '',
    paymentMode: 'Cash',
    receivedBy: '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Pre-fill the next auto receipt number.
  useEffect(() => {
    api.get('/receipts/next-no').then(({ data }) => {
      setForm((f) => ({ ...f, receiptNo: data.nextNo }));
    });
  }, []);

  // Fields where the first letter of each word should be capitalised.
  const AUTO_CAP = ['donorName', 'receivedBy', 'address'];
  // Uppercase only the first letter of each word; leaves the rest as typed
  // (Hindi/Devanagari has no case, so it is unaffected).
  const capitalizeWords = (s) => s.replace(/(^|\s)([a-z])/g, (m, sp, ch) => sp + ch.toUpperCase());

  const change = (e) => {
    const { name, value } = e.target;
    const v = AUTO_CAP.includes(name) ? capitalizeWords(value) : value;
    setForm({ ...form, [name]: v });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const { data } = await api.post('/receipts', form);
      navigate(`/receipt/${data.id}`); // go straight to printable receipt
    } catch (err) {
      setError(err.response?.data?.message || 'रसीद सहेजने में त्रुटि');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h3 className="section-title mb-3">नई दान रसीद / Donation Receipt Entry</h3>
      {error && <div className="alert alert-danger">{error}</div>}

      <form className="card shadow-sm p-4" onSubmit={submit}>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label fw-semibold">रसीद नं. (Receipt No.)</label>
            <input
              className="form-control form-control-lg"
              name="receiptNo"
              value={form.receiptNo}
              onChange={change}
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label fw-semibold">दिनांक (Date)</label>
            <input
              type="date"
              className="form-control form-control-lg"
              name="receiptDate"
              value={form.receiptDate}
              onChange={change}
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold">दानदाता का नाम (Donor Name)</label>
            <input
              className="form-control form-control-lg"
              name="donorName"
              value={form.donorName}
              onChange={change}
              autoCapitalize="words"
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label fw-semibold">मोबाइल नंबर (Mobile)</label>
            <input
              className="form-control form-control-lg"
              name="mobile"
              value={form.mobile}
              onChange={change}
              maxLength={15}
            />
          </div>

          <div className="col-12">
            <label className="form-label fw-semibold">पता (Address)</label>
            <textarea
              className="form-control"
              name="address"
              rows="2"
              value={form.address}
              onChange={change}
              autoCapitalize="words"
            />
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold">राशि ₹ (Amount)</label>
            <input
              type="number"
              step="0.01"
              min="1"
              className="form-control form-control-lg"
              name="amount"
              value={form.amount}
              onChange={change}
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label fw-semibold">दान का उद्देश्य (Purpose)</label>
            <input
              className="form-control form-control-lg"
              name="purpose"
              value={form.purpose}
              onChange={change}
              placeholder="जैसे: गौ सेवा, चारा दान"
            />
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold">भुगतान का तरीका (Payment Mode)</label>
            <select
              className="form-select form-select-lg"
              name="paymentMode"
              value={form.paymentMode}
              onChange={change}
            >
              <option value="Cash">नकद (Cash)</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">बैंक ट्रांसफर (Bank Transfer)</option>
              <option value="Cheque">चेक (Cheque)</option>
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label fw-semibold">द्वारा प्राप्त (Received By)</label>
            <input
              className="form-control form-control-lg"
              name="receivedBy"
              value={form.receivedBy}
              onChange={change}
              autoCapitalize="words"
            />
          </div>
        </div>

        <div className="mt-4 d-flex gap-2">
          <button className="btn btn-maroon btn-lg-app" disabled={saving}>
            {saving ? 'सहेजा जा रहा है...' : '✓ रसीद बनाएं (Generate Receipt)'}
          </button>
          <button type="button" className="btn btn-outline-secondary btn-lg-app" onClick={() => navigate('/')}>
            रद्द करें
          </button>
        </div>
      </form>
    </div>
  );
}
