-- Database Schema for Smart Phishing & Scam Detection Assistant

-- Enable foreign key checks
SET FOREIGN_KEY_CHECKS = 0;

-- Drop existing tables to ensure clean initialization
DROP TABLE IF EXISTS scan_histories;
DROP TABLE IF EXISTS threat_reports;
DROP TABLE IF EXISTS scam_patterns;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- Create Users table
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create Threat Reports table
CREATE TABLE threat_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    type VARCHAR(50) NOT NULL, -- URL, SMS, WHATSAPP, EMAIL, JOB_OFFER
    content TEXT NOT NULL,
    title VARCHAR(255),
    risk_score INT NOT NULL,
    threat_level VARCHAR(20) NOT NULL, -- LOW_RISK, MEDIUM_RISK, HIGH_RISK
    explanation TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_id BIGINT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create Scam Patterns table (for keyword checks and rules)
CREATE TABLE scam_patterns (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    type VARCHAR(50) NOT NULL, -- KEYWORD, REGEX, DOMAIN
    pattern VARCHAR(255) NOT NULL UNIQUE,
    risk_weight INT NOT NULL DEFAULT 10,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create Scan History table
CREATE TABLE scan_histories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    threat_report_id BIGINT NOT NULL,
    scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (threat_report_id) REFERENCES threat_reports(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default admin user (password is 'admin123' bcrypt-encoded)
-- BCrypt hash for 'admin123': $2a$10$U2K16sA1Zc31K5WvXq4V5epc1tWdYf8g5h6i7j8k9l0m1n2o3p4q5
-- We can seed some basic scam patterns as well
INSERT INTO users (username, email, password, role) VALUES
('admin', 'admin@smartscamdetect.com', '$2a$10$tQ11Lq05.a5.t21.Ua97Ae0G9u85j3a2h/sKj2cK7u4n2P7T.6HwO', 'ADMIN');

INSERT INTO scam_patterns (type, pattern, risk_weight, description) VALUES
('KEYWORD', 'lottery prize', 45, 'Lottery winning announcements'),
('KEYWORD', 'claim your prize', 45, 'Prize claiming message'),
('KEYWORD', 'verify your identity', 30, 'Identity verification request'),
('KEYWORD', 'urgent action', 35, 'Urgent action pressure pattern'),
('KEYWORD', 'account suspended', 40, 'Suspension warnings'),
('KEYWORD', 'bank verification', 40, 'Bank detail confirmation request'),
('KEYWORD', 'gift card', 25, 'Free gift card bait'),
('KEYWORD', 'whatsapp verification code', 50, 'WhatsApp hijacking bait'),
('KEYWORD', 'work from home salary', 35, 'Fake remote jobs'),
('KEYWORD', 'deposit required', 40, 'Upfront fee request'),
('DOMAIN', 'paypal-secure-update.net', 95, 'Fake PayPal phishing domain'),
('DOMAIN', 'secure-g00gle.com', 95, 'Fake Google authentication domain'),
('DOMAIN', 'support-netflix-billing.com', 90, 'Fake Netflix billing domain');
