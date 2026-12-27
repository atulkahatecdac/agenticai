-- Module 15: the MySQL database for the n8n examples 15_3, 15_6 and 15_7.
-- Load it once (PowerShell, in 15_n8n/):
--   Get-Content shop_schema.sql | docker exec -i mysql mysql -uroot -proot123
-- Running it again deletes the shop database and starts with empty tables.

DROP DATABASE IF EXISTS shop;
CREATE DATABASE shop;
GRANT ALL PRIVILEGES ON shop.* TO 'n8n'@'%';
USE shop;

-- 15_3 lead form
CREATE TABLE leads (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100),
  email       VARCHAR(150),
  company     VARCHAR(100),
  budget      VARCHAR(30),
  segment     VARCHAR(10),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 15_6 ticket API
CREATE TABLE tickets (
  ticket_id   VARCHAR(30) PRIMARY KEY,
  name        VARCHAR(100),
  email       VARCHAR(150),
  issue       TEXT,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 15_7 invoice reader
CREATE TABLE invoices (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  vendor          VARCHAR(150),
  invoice_number  VARCHAR(50),
  invoice_date    DATE,
  total           DECIMAL(12,2),
  currency        CHAR(3),
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
