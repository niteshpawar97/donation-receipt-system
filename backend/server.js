const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const runBackup = require('./scripts/backup');

const app = express();

app.use(cors());
app.use(express.json());

// ---- API Routes ----
app.use('/api/auth', require('./routes/auth'));
app.use('/api/donors', require('./routes/donors'));
app.use('/api/receipts', require('./routes/receipts'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/reports', require('./routes/reports'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// ---- Serve the built React frontend (single-app deployment) ----
// CLIENT_DIR can be set in .env; defaults to ../frontend/dist.
const clientDir = path.resolve(process.env.CLIENT_DIR || path.join(__dirname, '..', 'frontend', 'dist'));
if (fs.existsSync(path.join(clientDir, 'index.html'))) {
  app.use(express.static(clientDir));
  // SPA fallback: send index.html for any non-API GET route.
  app.get(/^\/(?!api\/).*/, (req, res) => {
    res.sendFile(path.join(clientDir, 'index.html'));
  });
  console.log(`Serving frontend from ${clientDir}`);
} else {
  console.log(`(frontend build not found at ${clientDir} - API only. Run "npm run build" in frontend.)`);
}

// Daily auto-backup at 02:00 server time.
// (Disable on hosts where mysqldump is unavailable by setting DISABLE_BACKUP=1)
if (process.env.DISABLE_BACKUP !== '1') {
  cron.schedule('0 2 * * *', () => {
    console.log('[cron] running daily database backup...');
    runBackup().catch((e) => console.error('[cron] backup error:', e.message));
  });
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
