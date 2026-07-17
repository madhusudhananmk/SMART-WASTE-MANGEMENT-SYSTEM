-- ============================================================
-- AI-Based Smart Waste Collection Optimization System
-- Database Schema v1.0
-- ============================================================

CREATE DATABASE IF NOT EXISTS smart_waste_db;
USE smart_waste_db;

-- ============================================================
-- USERS & AUTH
-- ============================================================

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(80) UNIQUE NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    role ENUM('admin', 'supervisor', 'driver') NOT NULL DEFAULT 'driver',
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    last_login DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE user_activity_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    action VARCHAR(100) NOT NULL,
    details TEXT,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================================
-- WASTE BINS
-- ============================================================

CREATE TABLE waste_bins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    bin_code VARCHAR(20) UNIQUE NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    address VARCHAR(255),
    zone VARCHAR(100),
    capacity_kg DECIMAL(8, 2) DEFAULT 100.00,
    current_fill_level DECIMAL(5, 2) DEFAULT 0.00,
    bin_type ENUM('general', 'recyclable', 'organic', 'hazardous') DEFAULT 'general',
    status ENUM('active', 'inactive', 'maintenance', 'overflowing') DEFAULT 'active',
    last_collected DATETIME,
    installed_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- TRUCKS
-- ============================================================

CREATE TABLE trucks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    truck_code VARCHAR(20) UNIQUE NOT NULL,
    plate_number VARCHAR(20) UNIQUE NOT NULL,
    model VARCHAR(100),
    capacity_kg DECIMAL(10, 2) DEFAULT 5000.00,
    current_load_kg DECIMAL(10, 2) DEFAULT 0.00,
    fuel_capacity_liters DECIMAL(8, 2) DEFAULT 100.00,
    current_fuel_liters DECIMAL(8, 2) DEFAULT 100.00,
    fuel_type ENUM('diesel', 'electric', 'cng') DEFAULT 'diesel',
    status ENUM('available', 'on_route', 'maintenance', 'offline') DEFAULT 'available',
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    last_maintenance DATE,
    next_maintenance DATE,
    total_distance_km DECIMAL(12, 2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- DRIVERS
-- ============================================================

CREATE TABLE drivers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE NOT NULL,
    employee_id VARCHAR(20) UNIQUE NOT NULL,
    license_number VARCHAR(50),
    license_expiry DATE,
    assigned_truck_id INT,
    shift_start TIME DEFAULT '06:00:00',
    shift_end TIME DEFAULT '14:00:00',
    status ENUM('active', 'on_duty', 'off_duty', 'on_leave') DEFAULT 'active',
    total_trips INT DEFAULT 0,
    total_distance_km DECIMAL(12, 2) DEFAULT 0.00,
    rating DECIMAL(3, 2) DEFAULT 5.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_truck_id) REFERENCES trucks(id) ON DELETE SET NULL
);

-- ============================================================
-- COLLECTION ROUTES
-- ============================================================

CREATE TABLE routes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    route_code VARCHAR(20) UNIQUE NOT NULL,
    route_name VARCHAR(150) NOT NULL,
    zone VARCHAR(100),
    assigned_truck_id INT,
    assigned_driver_id INT,
    planned_distance_km DECIMAL(10, 2),
    estimated_duration_min INT,
    actual_distance_km DECIMAL(10, 2),
    actual_duration_min INT,
    scheduled_date DATE,
    scheduled_start TIME,
    status ENUM('planned', 'in_progress', 'completed', 'cancelled') DEFAULT 'planned',
    optimization_score DECIMAL(5, 2),
    fuel_estimate_liters DECIMAL(8, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (assigned_truck_id) REFERENCES trucks(id) ON DELETE SET NULL,
    FOREIGN KEY (assigned_driver_id) REFERENCES drivers(id) ON DELETE SET NULL
);

CREATE TABLE route_bins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    route_id INT NOT NULL,
    bin_id INT NOT NULL,
    sequence_order INT NOT NULL,
    estimated_arrival TIME,
    actual_arrival TIME,
    collection_status ENUM('pending', 'collected', 'skipped') DEFAULT 'pending',
    waste_collected_kg DECIMAL(8, 2) DEFAULT 0.00,
    FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE,
    FOREIGN KEY (bin_id) REFERENCES waste_bins(id) ON DELETE CASCADE
);

-- ============================================================
-- COLLECTION HISTORY & SENSOR DATA
-- ============================================================

CREATE TABLE collection_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    bin_id INT NOT NULL,
    truck_id INT NOT NULL,
    driver_id INT,
    route_id INT,
    waste_collected_kg DECIMAL(8, 2) NOT NULL,
    bin_fill_before DECIMAL(5, 2),
    bin_fill_after DECIMAL(5, 2),
    collection_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    duration_seconds INT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bin_id) REFERENCES waste_bins(id),
    FOREIGN KEY (truck_id) REFERENCES trucks(id),
    FOREIGN KEY (driver_id) REFERENCES drivers(id),
    FOREIGN KEY (route_id) REFERENCES routes(id)
);

CREATE TABLE sensor_readings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    bin_id INT NOT NULL,
    fill_level DECIMAL(5, 2),
    temperature DECIMAL(5, 2),
    weight_kg DECIMAL(8, 2),
    battery_level DECIMAL(5, 2),
    reading_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bin_id) REFERENCES waste_bins(id)
);

-- ============================================================
-- FUEL & MAINTENANCE
-- ============================================================

CREATE TABLE fuel_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    truck_id INT NOT NULL,
    driver_id INT,
    fuel_liters DECIMAL(8, 2) NOT NULL,
    cost_per_liter DECIMAL(8, 2),
    total_cost DECIMAL(10, 2),
    odometer_km DECIMAL(12, 2),
    fill_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    station_name VARCHAR(150),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (truck_id) REFERENCES trucks(id),
    FOREIGN KEY (driver_id) REFERENCES drivers(id)
);

CREATE TABLE maintenance_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    truck_id INT NOT NULL,
    maintenance_type ENUM('routine', 'repair', 'emergency', 'inspection') NOT NULL,
    description TEXT,
    cost DECIMAL(10, 2),
    start_date DATE,
    end_date DATE,
    status ENUM('scheduled', 'in_progress', 'completed') DEFAULT 'scheduled',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (truck_id) REFERENCES trucks(id)
);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================

CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    notification_type ENUM('overflow', 'route_update', 'maintenance', 'alert', 'info') DEFAULT 'info',
    priority ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
    is_read BOOLEAN DEFAULT FALSE,
    related_entity_type VARCHAR(50),
    related_entity_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================================
-- AI PREDICTIONS
-- ============================================================

CREATE TABLE waste_predictions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    bin_id INT NOT NULL,
    predicted_fill_level DECIMAL(5, 2),
    predicted_collection_date DATE,
    confidence_score DECIMAL(5, 4),
    model_version VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bin_id) REFERENCES waste_bins(id)
);

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX idx_bins_zone ON waste_bins(zone);
CREATE INDEX idx_bins_status ON waste_bins(status);
CREATE INDEX idx_bins_fill_level ON waste_bins(current_fill_level);
CREATE INDEX idx_trucks_status ON trucks(status);
CREATE INDEX idx_routes_status ON routes(status);
CREATE INDEX idx_routes_date ON routes(scheduled_date);
CREATE INDEX idx_collection_bin ON collection_history(bin_id);
CREATE INDEX idx_collection_time ON collection_history(collection_time);
CREATE INDEX idx_sensor_bin ON sensor_readings(bin_id);
CREATE INDEX idx_sensor_time ON sensor_readings(reading_time);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX idx_predictions_bin ON waste_predictions(bin_id);
