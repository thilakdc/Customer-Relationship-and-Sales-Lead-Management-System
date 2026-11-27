CREATE DATABASE IF NOT EXISTS work_app
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

USE work_app;

CREATE TABLE IF NOT EXISTS companies (
    company_id BIGINT NOT NULL AUTO_INCREMENT,
    company_name VARCHAR(255) NOT NULL,
    industry VARCHAR(255) NOT NULL,
    website VARCHAR(2048),
    city VARCHAR(255) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',
    PRIMARY KEY (company_id),
    CONSTRAINT uk_companies_company_name UNIQUE (company_name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS contacts (
    contact_id BIGINT NOT NULL AUTO_INCREMENT,
    company_id BIGINT NOT NULL,
    first_name VARCHAR(255) NOT NULL,
    last_name VARCHAR(255) NOT NULL,
    designation VARCHAR(255),
    email VARCHAR(320) NOT NULL,
    phone VARCHAR(32) NOT NULL,
    PRIMARY KEY (contact_id),
    CONSTRAINT uk_contacts_email UNIQUE (email),
    INDEX idx_contacts_company_id (company_id),
    CONSTRAINT fk_contacts_company
        FOREIGN KEY (company_id) REFERENCES companies (company_id)
        ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS leads (
    lead_id BIGINT NOT NULL AUTO_INCREMENT,
    lead_source VARCHAR(255) NOT NULL,
    company_id BIGINT NOT NULL,
    contact_id BIGINT NULL,
    assigned_to VARCHAR(255) NOT NULL,
    created_date DATE NOT NULL DEFAULT (CURRENT_DATE),
    status VARCHAR(24) NOT NULL DEFAULT 'NEW',
    rating VARCHAR(16),
    notes TEXT,
    PRIMARY KEY (lead_id),
    INDEX idx_leads_company_id (company_id),
    INDEX idx_leads_contact_id (contact_id),
    CONSTRAINT fk_leads_company
        FOREIGN KEY (company_id) REFERENCES companies (company_id)
        ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_leads_contact
        FOREIGN KEY (contact_id) REFERENCES contacts (contact_id)
        ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS activities (
    activity_id BIGINT NOT NULL AUTO_INCREMENT,
    lead_id BIGINT NOT NULL,
    activity_type VARCHAR(24) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    due_date DATETIME(6) NOT NULL,
    completed_date DATETIME(6),
    outcome VARCHAR(255),
    notes TEXT,
    PRIMARY KEY (activity_id),
    INDEX idx_activities_lead_id (lead_id),
    INDEX idx_activities_due_date (due_date),
    CONSTRAINT fk_activities_lead
        FOREIGN KEY (lead_id) REFERENCES leads (lead_id)
        ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS opportunities (
    opportunity_id BIGINT NOT NULL AUTO_INCREMENT,
    lead_id BIGINT NOT NULL,
    opportunity_name VARCHAR(255) NOT NULL,
    estimated_value DECIMAL(12,2) NOT NULL,
    expected_close_date DATE NOT NULL,
    stage VARCHAR(24) NOT NULL DEFAULT 'PROSPECTING',
    probability INT,
    PRIMARY KEY (opportunity_id),
    INDEX idx_opportunities_lead_id (lead_id),
    CONSTRAINT chk_opportunities_estimated_value CHECK (estimated_value > 0),
    CONSTRAINT chk_opportunities_probability CHECK (probability IS NULL OR probability BETWEEN 0 AND 100),
    CONSTRAINT fk_opportunities_lead
        FOREIGN KEY (lead_id) REFERENCES leads (lead_id)
        ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB;
