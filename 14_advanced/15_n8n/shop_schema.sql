-- Module 15: the MySQL database for the n8n examples 15_3, 15_6, 15_7, 15_9 and 15_10.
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

-- 15_9 month-end accounts: the chart of accounts and the journal (one row per debit or credit)
CREATE TABLE accounts (
  code  INT PRIMARY KEY,
  name  VARCHAR(100),
  type  VARCHAR(10)          -- Asset, Liability, Equity, Income or Expense
);

INSERT INTO accounts VALUES
  (1000, 'Cash at Bank',            'Asset'),
  (1100, 'Money Owed by Customers', 'Asset'),
  (1200, 'Stock',                   'Asset'),
  (1500, 'Shelves and Tills',       'Asset'),
  (2000, 'Money Owed to Suppliers', 'Liability'),
  (2100, 'Bank Loan',               'Liability'),
  (3000, 'Owner''s Capital',        'Equity'),
  (4000, 'Sales',                   'Income'),
  (5000, 'Cost of Goods Sold',      'Expense'),
  (6000, 'Rent',                    'Expense'),
  (6100, 'Salaries',                'Expense'),
  (6200, 'Electricity and Internet','Expense'),
  (6300, 'Advertising',             'Expense'),
  (6400, 'Loan Interest',           'Expense');

CREATE TABLE journal (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  entry_no      INT,                -- the lines of one entry share a number; their debits = their credits
  entry_date    DATE,
  account_code  INT,
  description   VARCHAR(150),
  debit         DECIMAL(12,2) DEFAULT 0,
  credit        DECIMAL(12,2) DEFAULT 0,
  FOREIGN KEY (account_code) REFERENCES accounts(code)
);

INSERT INTO journal (entry_no, entry_date, account_code, description, debit, credit) VALUES
  -- November 2026: the shop opens
  ( 1, '2026-11-01', 1000, 'Owner puts money in',               50000,     0),
  ( 1, '2026-11-01', 3000, 'Owner puts money in',                   0, 50000),
  ( 2, '2026-11-01', 1000, 'Bank loan',                         20000,     0),
  ( 2, '2026-11-01', 2100, 'Bank loan',                             0, 20000),
  ( 3, '2026-11-02', 1500, 'Shelves and tills',                 12000,     0),
  ( 3, '2026-11-02', 1000, 'Shelves and tills',                     0, 12000),
  ( 4, '2026-11-03', 1200, 'Stock from Hudson Office Supplies', 30000,     0),
  ( 4, '2026-11-03', 2000, 'Stock from Hudson Office Supplies',     0, 30000),
  ( 5, '2026-11-05', 6000, 'November rent',                      3000,     0),
  ( 5, '2026-11-05', 1000, 'November rent',                         0,  3000),
  ( 6, '2026-11-15', 1000, 'Shop sales',                        18000,     0),
  ( 6, '2026-11-15', 4000, 'Shop sales',                            0, 18000),
  ( 7, '2026-11-15', 5000, 'Cost of the goods sold',            10800,     0),
  ( 7, '2026-11-15', 1200, 'Cost of the goods sold',                0, 10800),
  ( 8, '2026-11-20', 1100, 'Laptops for a company, pay later',   6000,     0),
  ( 8, '2026-11-20', 4000, 'Laptops for a company, pay later',      0,  6000),
  ( 9, '2026-11-20', 5000, 'Cost of the goods sold',             3600,     0),
  ( 9, '2026-11-20', 1200, 'Cost of the goods sold',                0,  3600),
  (10, '2026-11-25', 6300, 'Online ads',                         1200,     0),
  (10, '2026-11-25', 1000, 'Online ads',                            0,  1200),
  (11, '2026-11-30', 6100, 'Salaries',                           5000,     0),
  (11, '2026-11-30', 1000, 'Salaries',                              0,  5000),
  (12, '2026-11-30', 6200, 'Electricity and internet',            400,     0),
  (12, '2026-11-30', 1000, 'Electricity and internet',              0,   400),
  (13, '2026-11-30', 6400, 'Loan interest',                       150,     0),
  (13, '2026-11-30', 1000, 'Loan interest',                         0,   150),
  -- December 2026: the holiday month
  (14, '2026-12-01', 6000, 'December rent',                      3000,     0),
  (14, '2026-12-01', 1000, 'December rent',                         0,  3000),
  (15, '2026-12-03', 2000, 'Pay Hudson Office Supplies',        20000,     0),
  (15, '2026-12-03', 1000, 'Pay Hudson Office Supplies',            0, 20000),
  (16, '2026-12-05', 1200, 'Stock from Hudson Office Supplies', 25000,     0),
  (16, '2026-12-05', 2000, 'Stock from Hudson Office Supplies',     0, 25000),
  (17, '2026-12-10', 1000, 'The company pays for its laptops',   6000,     0),
  (17, '2026-12-10', 1100, 'The company pays for its laptops',      0,  6000),
  (18, '2026-12-12', 1000, 'Shop sales',                        21000,     0),
  (18, '2026-12-12', 4000, 'Shop sales',                            0, 21000),
  (19, '2026-12-12', 5000, 'Cost of the goods sold',            12600,     0),
  (19, '2026-12-12', 1200, 'Cost of the goods sold',                0, 12600),
  (20, '2026-12-15', 6300, 'Holiday ads',                        2000,     0),
  (20, '2026-12-15', 1000, 'Holiday ads',                           0,  2000),
  (21, '2026-12-19', 1100, 'Monitors for a school, pay later',   9000,     0),
  (21, '2026-12-19', 4000, 'Monitors for a school, pay later',      0,  9000),
  (22, '2026-12-19', 5000, 'Cost of the goods sold',             5400,     0),
  (22, '2026-12-19', 1200, 'Cost of the goods sold',                0,  5400),
  (23, '2026-12-22', 1000, 'Holiday shop sales',                 8000,     0),
  (23, '2026-12-22', 4000, 'Holiday shop sales',                    0,  8000),
  (24, '2026-12-22', 5000, 'Cost of the goods sold',             4800,     0),
  (24, '2026-12-22', 1200, 'Cost of the goods sold',                0,  4800),
  (25, '2026-12-31', 6100, 'Salaries, with holiday staff',       5500,     0),
  (25, '2026-12-31', 1000, 'Salaries, with holiday staff',          0,  5500),
  (26, '2026-12-31', 6200, 'Electricity and internet',            450,     0),
  (26, '2026-12-31', 1000, 'Electricity and internet',              0,   450),
  (27, '2026-12-31', 6400, 'Loan interest',                       150,     0),
  (27, '2026-12-31', 1000, 'Loan interest',                         0,   150),
  (28, '2026-12-31', 2100, 'Pay back part of the loan',          1000,     0),
  (28, '2026-12-31', 1000, 'Pay back part of the loan',             0,  1000);

-- 15_10 expense approval (status is waiting, approved or declined)
CREATE TABLE expenses (
  claim_id    VARCHAR(30) PRIMARY KEY,
  name        VARCHAR(100),
  email       VARCHAR(150),
  item        VARCHAR(200),
  amount      DECIMAL(10,2),
  status      VARCHAR(10),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
