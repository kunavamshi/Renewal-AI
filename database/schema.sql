-- SaaS Subscription Renewal Prediction Database Schema
-- MySQL 8.0 Compatible

CREATE DATABASE IF NOT EXISTS saas_renewal_db;
USE saas_renewal_db;

-- Users table for authentication
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Customers table
CREATE TABLE customers (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    company_name VARCHAR(255) NOT NULL,
    company_size ENUM('Startup', 'SMB', 'Mid-Market', 'Enterprise') NOT NULL,
    industry VARCHAR(100) NOT NULL,
    contract_type ENUM('Monthly', 'Annual', 'Multi-Year') NOT NULL,
    contract_duration_months INT NOT NULL,
    renewal_history_count INT DEFAULT 0,
    
    -- Product Usage Metrics
    avg_login_frequency DECIMAL(10,2) NOT NULL,
    avg_session_duration DECIMAL(10,2) NOT NULL,
    feature_adoption_rate DECIMAL(5,2) NOT NULL,
    inactive_days_last_30 INT NOT NULL,
    license_utilization_pct DECIMAL(5,2) NOT NULL,
    
    -- Support & Engagement
    support_tickets_raised INT NOT NULL,
    avg_ticket_resolution_time DECIMAL(10,2) NOT NULL,
    csat_score DECIMAL(3,1) NOT NULL,
    nps_score INT NOT NULL,
    onboarding_completed BOOLEAN DEFAULT FALSE,
    
    -- Financial
    monthly_revenue DECIMAL(10,2) NOT NULL,
    discount_applied DECIMAL(5,2) DEFAULT 0.00,
    payment_delays_count INT DEFAULT 0,
    
    -- ML Prediction Outputs
    renewal_probability DECIMAL(5,2),
    risk_category ENUM('High', 'Medium', 'Low'),
    analyzed_at DATETIME,
    renewal_status BOOLEAN, -- Ground truth for training
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_company_name (company_name),
    INDEX idx_risk_category (risk_category),
    INDEX idx_renewal_probability (renewal_probability)
);

-- Model performance tracking
CREATE TABLE model_metrics (
    id INT AUTO_INCREMENT PRIMARY KEY,
    model_name VARCHAR(100) NOT NULL,
    accuracy DECIMAL(5,4) NOT NULL,
    precision_score DECIMAL(5,4) NOT NULL,
    recall_score DECIMAL(5,4) NOT NULL,
    f1_score DECIMAL(5,4) NOT NULL,
    roc_auc DECIMAL(5,4) NOT NULL,
    training_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    model_path VARCHAR(255) NOT NULL
);

-- Feature importance tracking
CREATE TABLE feature_importance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    model_name VARCHAR(100) NOT NULL,
    feature_name VARCHAR(100) NOT NULL,
    importance_value DECIMAL(10,6) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_model_feature (model_name, feature_name)
);

-- Insert sample data for demonstration
INSERT INTO customers (
    company_name, company_size, industry, contract_type, contract_duration_months,
    renewal_history_count, avg_login_frequency, avg_session_duration, feature_adoption_rate,
    inactive_days_last_30, license_utilization_pct, support_tickets_raised,
    avg_ticket_resolution_time, csat_score, nps_score, onboarding_completed,
    monthly_revenue, discount_applied, payment_delays_count, renewal_status
) VALUES 
('TechCorp Solutions', 'Enterprise', 'Technology', 'Annual', 12, 3, 15.5, 45.2, 78.5, 2, 85.0, 3, 24.5, 4.2, 8, TRUE, 5000.00, 10.0, 0, TRUE),
('DataFlow Inc', 'SMB', 'Healthcare', 'Monthly', 1, 1, 8.2, 25.3, 45.2, 8, 60.0, 7, 48.2, 3.1, 2, TRUE, 1200.00, 5.0, 2, FALSE),
('CloudNine Systems', 'Mid-Market', 'Finance', 'Annual', 12, 2, 12.8, 35.6, 65.8, 4, 72.0, 5, 36.8, 3.8, 6, TRUE, 3500.00, 8.0, 1, TRUE),
('StartupXYZ', 'Startup', 'E-commerce', 'Monthly', 1, 0, 5.5, 18.2, 32.1, 12, 45.0, 9, 72.5, 2.5, -2, FALSE, 800.00, 15.0, 3, FALSE),
('MegaCorp Industries', 'Enterprise', 'Manufacturing', 'Multi-Year', 36, 5, 18.9, 52.3, 85.2, 1, 92.0, 2, 18.2, 4.6, 9, TRUE, 8500.00, 5.0, 0, TRUE);
