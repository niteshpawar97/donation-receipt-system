-- =====================================================================
--  Donation Receipt Management System - MySQL Schema
--  Run: mysql -u root -p < schema.sql   (or use `npm run init-db`)
-- =====================================================================

CREATE DATABASE IF NOT EXISTS donation_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE donation_db;

-- ---------------------------------------------------------------------
-- Users (Admin / Operator)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Users (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  name      VARCHAR(120)  NOT NULL,
  username  VARCHAR(60)   NOT NULL UNIQUE,
  password  VARCHAR(255)  NOT NULL,            -- bcrypt hash
  role      ENUM('admin','operator') NOT NULL DEFAULT 'operator',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Donors
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Donors (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  name      VARCHAR(160) NOT NULL,
  mobile    VARCHAR(20),
  address   VARCHAR(400),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_donor_mobile (mobile),
  INDEX idx_donor_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Receipts
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Receipts (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  receiptNo     INT NOT NULL UNIQUE,                 -- prevents duplicates
  donorId       INT NOT NULL,
  amount        DECIMAL(12,2) NOT NULL,
  amountInWords VARCHAR(500),
  purpose       VARCHAR(255),
  paymentMode   ENUM('Cash','UPI','Bank Transfer','Cheque') NOT NULL DEFAULT 'Cash',
  receivedBy    VARCHAR(160),
  receiptDate   DATE NOT NULL,
  createdAt     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_receipt_donor FOREIGN KEY (donorId) REFERENCES Donors(id),
  INDEX idx_receipt_date (receiptDate),
  INDEX idx_receipt_no (receiptNo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
