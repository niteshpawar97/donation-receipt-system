# 🐄 दान रसीद प्रबंधन प्रणाली — Donation Receipt Management System

A simple, professional donation-receipt system for an NGO / Gaushala
(**पीर बाबा रामदेव गौशाला सेवा समिति**, किरड़ोली, सीकर).

**Stack:** React.js (Vite) + Bootstrap (frontend) · Node.js + Express (backend) · MySQL (database)

---

## ✨ Features

- Auto-generated, **duplicate-proof** receipt numbers
- Donor entry: name, mobile, address, amount, purpose, payment mode, received-by, date
- Receipt printed in the **traditional receipt-book layout** (A5), with NGO name, Reg. No., PAN, address & contact
- **Amount auto-converted to Hindi words** (Indian numbering system)
- **Print**, **Download PDF**, and **Duplicate copy** (मूल + द्वितीय प्रति)
- Dashboard: total / today / monthly donations, donor count, search by receipt no., name or mobile
- Reports: daily, monthly, date-wise + **Export to Excel**
- User roles: **Admin** & **Operator** (JWT auth)
- **Daily automatic DB backup** (mysqldump via cron)
- Mobile-responsive, **Hindi UI**, maroon & gold theme, large operator-friendly buttons

---

## 📁 Project Structure

```
donation-receipt-system/
├── backend/
│   ├── config/
│   │   ├── db.js              # MySQL connection pool
│   │   └── initDb.js          # creates schema + seeds default admin
│   ├── middleware/
│   │   └── auth.js            # JWT verify + role guard
│   ├── routes/
│   │   ├── auth.js            # login, users
│   │   ├── donors.js          # donor list / detail
│   │   ├── receipts.js        # create / list / view receipts (+ Hindi words)
│   │   ├── dashboard.js       # summary stats
│   │   └── reports.js         # daily/monthly/range + Excel export
│   ├── scripts/
│   │   └── backup.js          # mysqldump backup
│   ├── utils/
│   │   └── hindiWords.js      # number -> Hindi words
│   ├── schema.sql             # full MySQL schema
│   ├── server.js              # Express app + daily cron backup
│   └── .env.example
└── frontend/                 # Vite + React
    ├── index.html            # Vite entry (project root)
    ├── vite.config.js        # dev server + /api proxy
    └── src/
        ├── main.jsx          # app entry
        ├── api.js             # axios instance (JWT)
        ├── App.js             # routes
        ├── context/AuthContext.js
        ├── components/
        │   ├── Navbar.js
        │   └── ReceiptTemplate.js   # the printable receipt slip
        ├── pages/
        │   ├── Login.js
        │   ├── Dashboard.js
        │   ├── NewReceipt.js
        │   ├── ReceiptView.js       # print / PDF / duplicate
        │   ├── Donors.js
        │   └── Reports.js
        └── styles.css         # theme + A5 print CSS
```

---

## 🛠 Installation

### Prerequisites
- Node.js 18+
- MySQL 8+ (ensure `mysqldump` is on your PATH for backups)

### 1. Database + Backend

```bash
cd backend
npm install

# configure environment
copy .env.example .env        # (Windows)   |   cp .env.example .env (mac/linux)
# edit .env -> set DB_PASSWORD, JWT_SECRET, admin credentials

# create database, tables and the default admin user
npm run init-db

# start the API (http://localhost:5000)
npm run dev        # or: npm start
```

> Default login created on first init: **admin / admin123** — change it after logging in.

#### If your MySQL user can't create databases

`npm run init-db` runs `schema.sql`, which starts with `CREATE DATABASE`. If your
MySQL account is a restricted app user (e.g. shared hosting) without that
privilege, init-db will fail with *"Access denied … to database"*. In that case:

1. Have an admin (root) create the database + tables once from `schema.sql`, **or**
   ensure the DB already exists.
2. Seed the admin user with the privilege-free script:

```bash
npm run seed-admin              # create admin if no users exist
npm run seed-admin -- --force   # reset the admin password
```

This is the usual cause of a **"Invalid credentials"** login error: the tables
exist but the `Users` table is empty because the seed step never ran.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev        # opens http://localhost:3000
```

The Vite dev server proxies `/api` to `http://localhost:5000`
(see `frontend/vite.config.js`), so no extra config is needed in development.

### 3. Production build (optional)

```bash
cd frontend
npm run build      # outputs static files in frontend/dist
npm run preview    # locally preview the production build
```

Serve `frontend/dist` with any static host (or Express `express.static`).

---

## 🔌 API Reference (all under `/api`)

| Method | Endpoint              | Role  | Description                                   |
|--------|-----------------------|-------|-----------------------------------------------|
| POST   | `/auth/login`         | any   | Login, returns JWT                            |
| GET    | `/auth/me`            | auth  | Current user                                  |
| GET    | `/auth/users`         | admin | List users                                    |
| POST   | `/auth/users`         | admin | Create operator/admin                         |
| GET    | `/receipts/next-no`   | auth  | Next auto receipt number                      |
| GET    | `/receipts`           | auth  | List / search (`search`,`from`,`to`)          |
| GET    | `/receipts/:id`       | auth  | Single receipt (for view / reprint)           |
| POST   | `/receipts`           | auth  | Create donor (if new) + receipt               |
| GET    | `/donors`             | auth  | Donor list with totals (`search`)             |
| GET    | `/donors/:id`         | auth  | Donor + their receipts                        |
| GET    | `/dashboard`          | auth  | Summary cards + 7-day trend                   |
| GET    | `/reports`            | auth  | `type=daily|monthly|range`                    |
| GET    | `/reports/export`     | auth  | Same params → Excel (.xlsx) download          |

---

## 🧾 Receipt / Hindi words

`backend/utils/hindiWords.js` converts the amount using the Indian numbering
system (हज़ार / लाख / करोड़). Example:

```
125000   -> एक लाख पच्चीस हज़ार रुपये मात्र
1500.50  -> एक हज़ार पाँच सौ रुपये पचास पैसे मात्र
```

The words are stored in `Receipts.amountInWords` at creation time and shown on
the receipt next to **(रूपये शब्दों में)**.

---

## 💾 Backups

- Automatic: `server.js` runs `node-cron` daily at **02:00** → `backend/backups/`.
- Manual: `npm run backup` inside `backend/`.

Backups use `mysqldump`; set `MYSQLDUMP_PATH` in `.env` if it isn't on your PATH.

---

## 🖨 Printing tips

- Use the **प्रिंट करें** button on the receipt view; the page is styled with
  `@page { size: A5 }` so it prints on A5 paper / receipt slips.
- Toggle **डुप्लीकेट प्रति** to print original + duplicate together.
- **PDF डाउनलोड** renders the slip via html2canvas → jsPDF (A5).

---

## 👥 User roles

- **Admin** — everything, plus the **उपयोगकर्ता (Users)** page (`/users`) to create
  and list operators/admins.
- **Operator** — create receipts, view dashboard, donors and reports. The Users
  menu and `/users` page are hidden/blocked for operators.
