const express = require('express');
const pool = require('../config/db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired);

// GET /api/dashboard  - summary cards
router.get('/', async (req, res) => {
  try {
    const [[stats]] = await pool.query(`
      SELECT
        (SELECT COALESCE(SUM(amount),0) FROM Receipts) AS totalAmount,
        (SELECT COUNT(*) FROM Receipts)                AS totalReceipts,
        (SELECT COALESCE(SUM(amount),0) FROM Receipts WHERE receiptDate = CURDATE()) AS todayAmount,
        (SELECT COUNT(*) FROM Receipts WHERE receiptDate = CURDATE())                AS todayCount,
        (SELECT COALESCE(SUM(amount),0) FROM Receipts
           WHERE YEAR(receiptDate)=YEAR(CURDATE()) AND MONTH(receiptDate)=MONTH(CURDATE())) AS monthAmount,
        (SELECT COUNT(*) FROM Receipts
           WHERE YEAR(receiptDate)=YEAR(CURDATE()) AND MONTH(receiptDate)=MONTH(CURDATE()))  AS monthCount,
        (SELECT COUNT(*) FROM Donors) AS totalDonors
    `);

    // Last 7 days trend for a small chart.
    const [trend] = await pool.query(`
      SELECT receiptDate AS date, SUM(amount) AS amount
        FROM Receipts
       WHERE receiptDate >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
       GROUP BY receiptDate
       ORDER BY receiptDate`);

    res.json({ ...stats, trend });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
