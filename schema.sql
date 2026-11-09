-- =====================================================
-- Lost and Found board - database schema and sample data
-- Run with:  mysql -u root -p < schema.sql
-- =====================================================

CREATE DATABASE IF NOT EXISTS lost_and_found
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE lost_and_found;

DROP TABLE IF EXISTS items;

CREATE TABLE items (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name           VARCHAR(100) NOT NULL,                -- what the item is, e.g. "Black iPhone 13"
  description    TEXT NULL,                            -- optional extra details
  category       ENUM('electronics','keys','documents','books',
                      'clothing','bags','other') NOT NULL,
  location_found VARCHAR(150) NOT NULL,                -- where it was found
  date_found     DATE NOT NULL,                        -- when it was found
  is_claimed     TINYINT(1) NOT NULL DEFAULT 0,        -- 0 = unclaimed, 1 = owner collected it
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                 ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_category (category),
  INDEX idx_is_claimed (is_claimed),
  INDEX idx_date_found (date_found)
) ENGINE=InnoDB;

-- Sample data
INSERT INTO items (name, description, category, location_found, date_found, is_claimed) VALUES
  ('Black iPhone 13', 'Cracked screen protector, blue case', 'electronics', 'Library, 2nd floor', '2026-11-02', 0),
  ('Set of 3 keys', 'Silver ring with a red tag', 'keys', 'Cafeteria', '2026-11-03', 0),
  ('Student ID card', 'Name on card: A. Bekele', 'documents', 'Lecture Hall B', '2026-11-04', 1),
  ('Calculus textbook', 'Stewart, 8th edition', 'books', 'Study Room 4', '2026-11-05', 0),
  ('Blue backpack', 'Contains a notebook and a water bottle', 'bags', 'Main gate', '2026-11-06', 0);

-- ---------- Queries used by the API (all parameterised in the code) ----------
-- SELECT * FROM items ORDER BY date_found DESC, id DESC;
-- SELECT * FROM items WHERE id = ?;
-- INSERT INTO items (name, description, category, location_found, date_found, is_claimed) VALUES (?, ?, ?, ?, ?, ?);
-- UPDATE items SET name = ?, description = ?, category = ?, location_found = ?, date_found = ?, is_claimed = ? WHERE id = ?;
-- DELETE FROM items WHERE id = ?;
