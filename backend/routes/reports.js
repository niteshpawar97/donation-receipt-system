const express = require('express');
const ExcelJS = require('exceljs');
const pool = require('../config/db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired);

// Build the WHERE clause + params for a date range / type.
function rangeQuery(query) {
  const { type, date, month, from, to } = query;
  let where = '1=1';
  const params = [];

  if (type === 'daily' && date) {
    where = 'r.receiptDate = ?';
    params.push(date);
  } else if (type === 'monthly' && month) {
    // month = 'YYYY-MM'
    where = 'DATE_FORMAT(r.receiptDate, "%Y-%m") = ?';
    params.push(month);
  } else if (type === 'range' && from && to) {
    where = 'r.receiptDate BETWEEN ? AND ?';
    params.push(from, to);
  }
  return { where, params };
}

// GET /api/reports?type=daily|monthly|range&...   - JSON report
router.get('/', async (req, res) => {
  try {
    const { where, params } = rangeQuery(req.query);
    const [rows] = await pool.query(
      `SELECT r.receiptNo, r.receiptDate, d.name AS donorName, d.mobile AS donorMobile,
              r.amount, r.paymentMode, r.purpose, r.receivedBy
         FROM Receipts r
         JOIN Donors d ON d.id = r.donorId
        WHERE ${where}
        ORDER BY r.receiptDate, r.receiptNo`,
      params
    );
    const total = rows.reduce((sum, r) => sum + Number(r.amount), 0);

    // Payment-mode breakdown.
    const byMode = {};
    rows.forEach((r) => { byMode[r.paymentMode] = (byMode[r.paymentMode] || 0) + Number(r.amount); });

    res.json({ rows, total, count: rows.length, byMode });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/reports/export?type=...   - download Excel (.xlsx)
router.get('/export', async (req, res) => {
  try {
    const { where, params } = rangeQuery(req.query);
    const [rows] = await pool.query(
      `SELECT r.receiptNo, r.receiptDate, d.name AS donorName, d.mobile AS donorMobile,
              r.amount, r.paymentMode, r.purpose, r.receivedBy
         FROM Receipts r
         JOIN Donors d ON d.id = r.donorId
        WHERE ${where}
        ORDER BY r.receiptDate, r.receiptNo`,
      params
    );

    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Donations');

    ws.columns = [
      { header: 'Receipt No', key: 'receiptNo', width: 12 },
      { header: 'Date', key: 'receiptDate', width: 14 },
      { header: 'Donor Name', key: 'donorName', width: 28 },
      { header: 'Mobile', key: 'donorMobile', width: 16 },
      { header: 'Amount', key: 'amount', width: 14 },
      { header: 'Payment Mode', key: 'paymentMode', width: 16 },
      { header: 'Purpose', key: 'purpose', width: 24 },
      { header: 'Received By', key: 'receivedBy', width: 20 },
    ];
    ws.getRow(1).font = { bold: true };
    ws.getRow(1).fill = {
      type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF800000' },
    };
    ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

    rows.forEach((r) => ws.addRow(r));

    // Total row.
    const total = rows.reduce((s, r) => s + Number(r.amount), 0);
    const totalRow = ws.addRow({ donorName: 'TOTAL', amount: total });
    totalRow.font = { bold: true };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=donation-report.xlsx`);
    await wb.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
