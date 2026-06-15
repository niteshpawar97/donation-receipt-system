// =====================================================================
//  Initialise the database: create schema + seed a default admin user.
//  Run with:  npm run init-db
// =====================================================================
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function init() {
  const dbName = process.env.DB_NAME || 'donation_db';

  // Connect WITHOUT a database first so we can create it.
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });

  console.log('Connected to MySQL. Applying schema...');
  const schema = fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8');
  await connection.query(schema);
  console.log('Schema applied.');

  await connection.changeUser({ database: dbName });

  // Seed default admin if Users table is empty.
  const [rows] = await connection.query('SELECT COUNT(*) AS c FROM Users');
  if (rows[0].c === 0) {
    const name = process.env.ADMIN_NAME || 'Administrator';
    const username = process.env.ADMIN_USERNAME || 'admin';
    const password = process.env.ADMIN_PASSWORD || 'admin123';
    const hash = await bcrypt.hash(password, 10);
    await connection.query(
      'INSERT INTO Users (name, username, password, role) VALUES (?, ?, ?, ?)',
      [name, username, hash, 'admin']
    );
    console.log(`Default admin created -> username: "${username}"  password: "${password}"`);
    console.log('>> Please change this password after first login.');
  } else {
    console.log('Users already exist - skipping admin seed.');
  }

  await connection.end();
  console.log('Database initialisation complete.');
  process.exit(0);
}

init().catch((err) => {
  console.error('DB init failed:', err.message);
  process.exit(1);
});
