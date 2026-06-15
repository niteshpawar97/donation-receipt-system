# 🚀 Deploying on Shared Hosting (cPanel + Node.js)

This guide deploys the system as a **single Node.js app** that serves both the
API and the React frontend on one domain — the simplest setup for shared hosting.

> Requires a host with **cPanel → "Setup Node.js App"** (Passenger). Most modern
> shared hosts (Hostinger, Namecheap, A2, etc.) have this.

---

## Step 1 — Build the frontend (on your PC)

```bash
cd frontend
npm install
npm run build
```

This creates `frontend/dist/`. Two options for where it goes:

- **A (default):** keep the folder layout — upload both `backend/` and
  `frontend/dist/`. The server auto-finds `../frontend/dist`.
- **B (flatter):** copy `frontend/dist` into `backend/public` and set
  `CLIENT_DIR=./public` in `.env`. Then you only upload the `backend/` folder.

---

## Step 2 — Create the MySQL database (cPanel → MySQL Databases)

1. Create a database (e.g. `youruser_donation`).
2. Create a DB user + password, and **add the user to the database with All Privileges**.
3. Import the tables: cPanel → **phpMyAdmin** → select the DB → **Import** →
   upload `backend/schema.sql`.
   - If the import fails on the `CREATE DATABASE`/`USE` lines, delete those top
     lines from `schema.sql` (the DB already exists in cPanel) and import again.

---

## Step 3 — Upload the backend

Upload the `backend/` folder (and `frontend/dist` if using option A) via
**File Manager** or FTP, e.g. to `/home/youruser/donation-app/`.

**Do not upload** `node_modules` — it gets installed on the server in Step 4.

---

## Step 4 — Setup Node.js App (cPanel)

1. cPanel → **Setup Node.js App** → **Create Application**.
2. **Node.js version:** 18 or higher.
3. **Application mode:** Production.
4. **Application root:** the folder you uploaded, e.g. `donation-app/backend`.
5. **Application startup file:** `server.js`.
6. Click **Create**.

### Environment variables
In the same screen, add your variables (these replace the `.env` file):

```
DB_HOST=localhost
DB_USER=youruser_dbuser
DB_PASSWORD=your_db_password
DB_NAME=youruser_donation
JWT_SECRET=a_long_random_secret_string
DISABLE_BACKUP=1
CLIENT_DIR=./public        # only if you used build option B
```

> `PORT` is managed by Passenger — you don't set it.

---

## Step 5 — Install dependencies & seed admin

In the Setup Node.js App screen:

1. Click **Run NPM Install**.
2. Open the **terminal** (cPanel → Terminal) or use the app's "Run JS script"
   and run the admin seeder (works even without CREATE DATABASE rights):

```bash
cd ~/donation-app/backend
npm run seed-admin
```

This creates the **admin / admin123** login (change `ADMIN_PASSWORD` env first,
or reset later with `npm run seed-admin -- --force`).

---

## Step 6 — Start & visit

Click **Restart** in the Setup Node.js App screen. Visit your domain:

```
https://yourdomain.com
```

You should see the login page. Log in with your admin user. 🎉

---

## Notes for shared hosting

- **Backups:** `mysqldump` is often blocked on shared hosting, so we set
  `DISABLE_BACKUP=1`. Use **cPanel → Backup** (schedule automatic backups) or
  phpMyAdmin **Export** instead.
- **HTTPS:** enable a free **Let's Encrypt SSL** in cPanel (AutoSSL).
- **Updating the app:** rebuild the frontend locally, re-upload `dist`, upload
  changed backend files, then click **Restart** in Setup Node.js App.
- **Logs:** check the app's `stderr.log` / `stdout.log` in the application root
  if something doesn't start.

---

## Alternative: backend can't run on your host?

If your host is PHP-only (no "Setup Node.js App"):

- Upload `frontend/dist` to `public_html` (static site works anywhere).
- Host the backend free on **Render.com** or **Railway.app**, and set the
  frontend's API base URL to that backend (ask and I'll switch `api.js` to use
  `VITE_API_URL` + enable CORS for your domain).
