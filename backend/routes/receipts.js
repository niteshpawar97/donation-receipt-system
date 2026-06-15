const express = require('express');
const pool = require('../config/db');
const { authRequired } = require('../middleware/auth');
const { amountToHindiWords } = require('../utils/hindiWords');

const router = express.Router();
router.use(authRequired);

// Helper: full receipt joined with donor info.
async function getFullReceipt(conn, receiptId) {
  const [[row]] = await conn.query(
    `SELECT r.*, d.name AS donorName, d.mobile AS donorMobile, d.address AS donorAddress
       FROM Receipts r
       JOIN Donors d ON d.id = r.donorId
      WHERE r.id = ?`,
    [receiptId]
  );
  return row;
}

// GET /api/receipts/next-no  - peek at the next receipt number
router.get('/next-no', async (req, res) => {
  const [[row]] = await pool.query('SELECT COALESCE(MAX(receiptNo),0)+1 AS nextNo FROM Receipts');
  res.json({ nextNo: row.nextNo });
});

// GET /api/receipts?search=&from=&to=&page=&limit=  - paginated list / search
router.get('/', async (req, res) => {
  try {
    const { search = '', from, to } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const offset = (page - 1) * limit;

    const like = `%${search}%`;
    const params = [like, like, like];
    let where = `(d.name LIKE ? OR d.mobile LIKE ? OR CAST(r.receiptNo AS CHAR) LIKE ?)`;

    if (from) { where += ' AND r.receiptDate >= ?'; params.push(from); }
    if (to)   { where += ' AND r.receiptDate <= ?'; params.push(to); }

    // Total matching count (for the pagination controls).
    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total
         FROM Receipts r JOIN Donors d ON d.id = r.donorId
        WHERE ${where}`,
      params
    );

    const [rows] = await pool.query(
      `SELECT r.*, d.name AS donorName, d.mobile AS donorMobile
         FROM Receipts r
         JOIN Donors d ON d.id = r.donorId
        WHERE ${where}
        ORDER BY r.receiptNo DESC
        LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json({ rows, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/receipts/:id  - single receipt (for view / reprint)
router.get('/:id', async (req, res) => {
  const row = await getFullReceipt(pool, req.params.id);
  if (!row) return res.status(404).json({ message: 'Receipt not found' });
  res.json(row);
});

// POST /api/receipts  - create a donor (if new) + receipt in one transaction
router.post('/', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const {
      donorName, mobile, address,
      amount, purpose, paymentMode, receivedBy, receiptDate,
      receiptNo, // optional - if omitted we auto-generate
    } = req.body;

    if (!donorName || !amount || !receiptDate) {
      conn.release();
      return res.status(400).json({ message: 'Donor name, amount and date are required' });
    }

    await conn.beginTransaction();

    // Reuse an existing donor with the same name+mobile, else create.
    let donorId;
    const [existing] = await conn.query(
      'SELECT id FROM Donors WHERE name = ? AND IFNULL(mobile,"") = IFNULL(?,"") LIMIT 1',
      [donorName, mobile || null]
    );
    if (existing.length) {
      donorId = existing[0].id;
      await conn.query('UPDATE Donors SET address = ? WHERE id = ?', [address || null, donorId]);
    } else {
      const [ins] = await conn.query(
        'INSERT INTO Donors (name, mobile, address) VALUES (?, ?, ?)',
        [donorName, mobile || null, address || null]
      );
      donorId = ins.insertId;
    }

    // Determine receipt number (auto if not supplied).
    let finalReceiptNo = Number(receiptNo);
    if (!finalReceiptNo) {
      const [[m]] = await conn.query('SELECT COALESCE(MAX(receiptNo),0)+1 AS n FROM Receipts');
      finalReceiptNo = m.n;
    }

    const amountInWords = amountToHindiWords(amount);

    const [rIns] = await conn.query(
      `INSERT INTO Receipts
        (receiptNo, donorId, amount, amountInWords, purpose, paymentMode, receivedBy, receiptDate)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        finalReceiptNo, donorId, amount, amountInWords,
        purpose || null, paymentMode || 'Cash', receivedBy || null, receiptDate,
      ]
    );

    await conn.commit();
    const full = await getFullReceipt(pool, rIns.insertId);
    res.status(201).json(full);
  } catch (err) {
    await conn.rollback();
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Receipt number already exists. Please use a different number.' });
    }
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  } finally {
    conn.release();
  }
});

module.exports = router;
