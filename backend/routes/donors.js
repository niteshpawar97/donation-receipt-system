const express = require('express');
const pool = require('../config/db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();
router.use(authRequired);

// GET /api/donors?search=&page=&limit=  - paginated donor list with totals
router.get('/', async (req, res) => {
  try {
    const search = `%${req.query.search || ''}%`;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const offset = (page - 1) * limit;

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM Donors d WHERE d.name LIKE ? OR d.mobile LIKE ?`,
      [search, search]
    );

    const [rows] = await pool.query(
      `SELECT d.*,
              COUNT(r.id)            AS totalReceipts,
              COALESCE(SUM(r.amount),0) AS totalAmount
         FROM Donors d
         LEFT JOIN Receipts r ON r.donorId = d.id
        WHERE d.name LIKE ? OR d.mobile LIKE ?
        GROUP BY d.id
        ORDER BY d.name
        LIMIT ? OFFSET ?`,
      [search, search, limit, offset]
    );

    res.json({ rows, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/donors/:id  - donor detail + their receipts
router.get('/:id', async (req, res) => {
  const [[donor]] = await pool.query('SELECT * FROM Donors WHERE id = ?', [req.params.id]);
  if (!donor) return res.status(404).json({ message: 'Donor not found' });
  const [receipts] = await pool.query(
    'SELECT * FROM Receipts WHERE donorId = ? ORDER BY receiptDate DESC',
    [req.params.id]
  );
  res.json({ ...donor, receipts });
});

module.exports = router;
