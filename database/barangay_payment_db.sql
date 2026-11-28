-- ============================================================================
-- ITEC 116 Final Project - Database Export (.sql)
-- System: Barangay Monthly Payment and Collection Management System
-- Prepared for: Zoe Marian Trinidad Sinad (CvSU - Main Campus)
-- Compatible with MySQL / MariaDB (XAMPP / phpMyAdmin)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `barangay_payment_db`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `barangay_payment_db`;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `collection_reports`;
DROP TABLE IF EXISTS `receipts`;
DROP TABLE IF EXISTS `payments`;
DROP TABLE IF EXISTS `monthly_bills`;
DROP TABLE IF EXISTS `residents`;
DROP TABLE IF EXISTS `users`;

CREATE TABLE `residents` (
  `resident_id` INT(11) NOT NULL AUTO_INCREMENT,
  `first_name` VARCHAR(50) NOT NULL,
  `last_name` VARCHAR(50) NOT NULL,
  `contact_number` VARCHAR(15) NOT NULL,
  `address` VARCHAR(255) NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`resident_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `users` (
  `user_id` INT(11) NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('Admin', 'Treasurer', 'Staff') NOT NULL DEFAULT 'Staff',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `monthly_bills` (
  `bill_id` INT(11) NOT NULL AUTO_INCREMENT,
  `resident_id` INT(11) NOT NULL,
  `billing_month` DATE NOT NULL,
  `amount_due` DECIMAL(10,2) NOT NULL CHECK (`amount_due` > 0),
  `due_date` DATE NOT NULL,
  `status` ENUM('Unpaid', 'Partially Paid', 'Paid', 'Overdue') NOT NULL DEFAULT 'Unpaid',
  PRIMARY KEY (`bill_id`),
  UNIQUE KEY `uq_resident_billing_month` (`resident_id`, `billing_month`),
  CONSTRAINT `fk_monthly_bills_resident` FOREIGN KEY (`resident_id`)
    REFERENCES `residents` (`resident_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `payments` (
  `payment_id` INT(11) NOT NULL AUTO_INCREMENT,
  `bill_id` INT(11) NOT NULL,
  `amount` DECIMAL(10,2) NOT NULL CHECK (`amount` > 0),
  `payment_date` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `payment_method` ENUM('Cash', 'GCash', 'Bank Transfer') NOT NULL,
  `reference_number` VARCHAR(100) NULL DEFAULT NULL,
  `status` ENUM('Completed', 'Voided') NOT NULL DEFAULT 'Completed',
  `recorded_by` INT(11) NOT NULL,
  PRIMARY KEY (`payment_id`),
  CONSTRAINT `fk_payments_bill` FOREIGN KEY (`bill_id`)
    REFERENCES `monthly_bills` (`bill_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_payments_user` FOREIGN KEY (`recorded_by`)
    REFERENCES `users` (`user_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `receipts` (
  `receipt_id` INT(11) NOT NULL AUTO_INCREMENT,
  `payment_id` INT(11) NOT NULL,
  `receipt_number` VARCHAR(30) NOT NULL,
  `issued_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `status` ENUM('Active', 'Voided') NOT NULL DEFAULT 'Active',
  PRIMARY KEY (`receipt_id`),
  UNIQUE KEY `uq_receipts_payment` (`payment_id`),
  UNIQUE KEY `uq_receipts_number` (`receipt_number`),
  CONSTRAINT `fk_receipts_payment` FOREIGN KEY (`payment_id`)
    REFERENCES `payments` (`payment_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `collection_reports` (
  `report_id` INT(11) NOT NULL AUTO_INCREMENT,
  `generated_by` INT(11) NOT NULL,
  `date_from` DATE NOT NULL,
  `date_to` DATE NOT NULL,
  `total_transactions` INT(11) NOT NULL DEFAULT 0 CHECK (`total_transactions` >= 0),
  `total_collections` DECIMAL(12,2) NOT NULL DEFAULT 0.00 CHECK (`total_collections` >= 0),
  `generated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`report_id`),
  CONSTRAINT `fk_collection_reports_user` FOREIGN KEY (`generated_by`)
    REFERENCES `users` (`user_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed Data (Default password for all 3 sample accounts: Password123!)
INSERT INTO `users` (`user_id`, `full_name`, `email`, `password_hash`, `role`, `is_active`) VALUES
(1, 'Zoe Marian Sinad', 'admin@barangay.gov.ph', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'Admin', 1),
(2, 'Juan Dela Cruz', 'treasurer@barangay.gov.ph', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'Treasurer', 1),
(3, 'Maria Santos', 'staff@barangay.gov.ph', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'Staff', 1);

INSERT INTO `residents` (`resident_id`, `first_name`, `last_name`, `contact_number`, `address`, `is_active`) VALUES
(1, 'Juan', 'Dela Cruz', '09171234567', 'Purok 1, Barangay San Isidro', 1),
(2, 'Ana', 'Reyes', '09182345678', 'Purok 2, Barangay San Isidro', 1),
(3, 'Pedro', 'Bautista', '09193456789', 'Purok 3, Barangay San Isidro', 1);

INSERT INTO `monthly_bills` (`bill_id`, `resident_id`, `billing_month`, `amount_due`, `due_date`, `status`) VALUES
(101, 1, '2026-10-01', 150.00, '2026-10-31', 'Paid'),
(102, 2, '2026-10-01', 150.00, '2026-10-31', 'Unpaid'),
(103, 3, '2026-11-01', 200.00, '2026-11-30', 'Unpaid');

INSERT INTO `payments` (`payment_id`, `bill_id`, `amount`, `payment_date`, `payment_method`, `reference_number`, `status`, `recorded_by`) VALUES
(501, 101, 150.00, '2026-10-15 10:30:00', 'Cash', NULL, 'Completed', 2);

INSERT INTO `receipts` (`receipt_id`, `payment_id`, `receipt_number`, `issued_at`, `status`) VALUES
(701, 501, 'BR-2026-000501', '2026-10-15 10:31:00', 'Active');

SET FOREIGN_KEY_CHECKS = 1;
