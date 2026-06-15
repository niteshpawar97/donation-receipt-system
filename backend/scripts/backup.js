// =====================================================================
//  Daily database backup using mysqldump.
//  - Run manually:  npm run backup
//  - Runs automatically every day at 02:00 (scheduled in server.js)
// =====================================================================
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

function timestamp() {
  // YYYY-MM-DD_HH-mm  (avoid ':' which is invalid in Windows filenames)
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}-${p(d.getMinutes())}`;
}

function runBackup() {
  const backupDir = path.resolve(process.env.BACKUP_DIR || './backups');
  if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

  const file = path.join(backupDir, `donation_db_${timestamp()}.sql`);
  const dump = process.env.MYSQLDUMP_PATH || 'mysqldump';
  const host = process.env.DB_HOST || 'localhost';
  const port = process.env.DB_PORT || 3306;
  const user = process.env.DB_USER || 'root';
  const pass = process.env.DB_PASSWORD || '';
  const db = process.env.DB_NAME || 'donation_db';

  // Password passed via env var MYSQL_PWD to avoid it showing in the process list.
  const cmd = `"${dump}" -h ${host} -P ${port} -u ${user} --databases ${db} --result-file="${file}"`;

  return new Promise((resolve, reject) => {
    exec(cmd, { env: { ...process.env, MYSQL_PWD: pass } }, (err, stdout, stderr) => {
      if (err) {
        console.error('[backup] failed:', stderr || err.message);
        return reject(err);
      }
      console.log(`[backup] saved -> ${file}`);
      resolve(file);
    });
  });
}

module.exports = runBackup;

// Allow running directly: `node scripts/backup.js`
if (require.main === module) {
  runBackup().then(() => process.exit(0)).catch(() => process.exit(1));
}
