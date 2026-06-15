// =====================================================================
//  Seed (or reset) the default admin user — WITHOUT needing CREATE
//  DATABASE privileges. Use this when the DB + tables already exist and
//  your MySQL user can only read/write (not create) the database.
//
//  Usage:
//    npm run seed-admin            -> create admin if no users exist
//    npm run seed-admin -- --force -> reset admin password even if users exist
// =====================================================================
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
require('dotenv').config();

async function seed() {
  const force = process.argv.includes('--force');
  const name = process.env.ADMIN_NAME || 'Administrator';
  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD || 'admin123';
  const hash = await bcrypt.hash(password, 10);

  const [[{ c }]] = await pool.query('SELECT COUNT(*) AS c FROM Users');

  if (c > 0 && !force) {
    console.log(`Users already exist (${c}). Use "npm run seed-admin -- --force" to reset the admin password.`);
    process.exit(0);
  }

  // Upsert the admin by username.
  await pool.query(
    `INSERT INTO Users (name, username, password, role)
     VALUES (?, ?, ?, 'admin')
     ON DUPLICATE KEY UPDATE name = VALUES(name), password = VALUES(password), role = 'admin'`,
    [name, username, hash]
  );

  console.log(`Admin ready -> username: "${username}"  password: "${password}"`);
  console.log('>> Please change this password after first login.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('seed-admin failed:', err.code || '', err.message);
  process.exit(1);
});
