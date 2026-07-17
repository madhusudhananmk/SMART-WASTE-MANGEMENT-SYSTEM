-- ============================================================
-- Seed Data for Smart Waste Collection System
-- ============================================================

USE smart_waste_db;

-- Admin user (password: admin123)
INSERT INTO users (username, email, password_hash, full_name, role, phone) VALUES
('admin', 'admin@smartwaste.com', '$2b$12$LJ3m4ys1Lz0QeD2rFZqKbOyVhS7YxZ1QwE3RtYuIopAsDfGhjKlZ', 'System Administrator', 'admin', '+91-9876543210'),
('supervisor1', 'supervisor@smartwaste.com', '$2b$12$LJ3m4ys1Lz0QeD2rFZqKbOyVhS7YxZ1QwE3RtYuIopAsDfGhjKlZ', 'Rajesh Kumar', 'supervisor', '+91-9876543211'),
('driver1', 'driver1@smartwaste.com', '$2b$12$LJ3m4ys1Lz0QeD2rFZqKbOyVhS7YxZ1QwE3RtYuIopAsDfGhjKlZ', 'Amit Singh', 'driver', '+91-9876543212'),
('driver2', 'driver2@smartwaste.com', '$2b$12$LJ3m4ys1Lz0QeD2rFZqKbOyVhS7YxZ1QwE3RtYuIopAsDfGhjKlZ', 'Vikram Patel', 'driver', '+91-9876543213'),
('driver3', 'driver3@smartwaste.com', '$2b$12$LJ3m4ys1Lz0QeD2rFZqKbOyVhS7YxZ1QwE3RtYuIopAsDfGhjKlZ', 'Suresh Reddy', 'driver', '+91-9876543214'),
('supervisor2', 'supervisor2@smartwaste.com', '$2b$12$LJ3m4ys1Lz0QeD2rFZqKbOyVhS7YxZ1QwE3RtYuIopAsDfGhjKlZ', 'Priya Sharma', 'supervisor', '+91-9876543215');

-- Waste Bins (Delhi region coordinates)
INSERT INTO waste_bins (bin_code, latitude, longitude, address, zone, capacity_kg, current_fill_level, bin_type, status) VALUES
('BIN-001', 28.6139, 77.2090, 'Connaught Place, Block A', 'Zone-A', 100, 45.5, 'general', 'active'),
('BIN-002', 28.6129, 77.2295, 'Connaught Place, Block B', 'Zone-A', 100, 72.3, 'recyclable', 'active'),
('BIN-003', 28.6280, 77.2175, 'Rajiv Chowk', 'Zone-A', 150, 88.1, 'general', 'overflowing'),
('BIN-004', 28.6328, 77.2195, 'Patel Chowk', 'Zone-B', 100, 30.0, 'organic', 'active'),
('BIN-005', 28.6415, 77.2340, 'Mandir Marg', 'Zone-B', 120, 55.8, 'general', 'active'),
('BIN-006', 28.6505, 77.2300, 'R K Puram', 'Zone-B', 100, 91.2, 'general', 'overflowing'),
('BIN-007', 28.5810, 77.2280, 'Nehru Place', 'Zone-C', 150, 40.3, 'recyclable', 'active'),
('BIN-008', 28.5930, 77.2510, 'Kalkaji', 'Zone-C', 100, 67.9, 'general', 'active'),
('BIN-009', 28.5680, 77.2120, 'Hauz Khas', 'Zone-C', 120, 22.5, 'organic', 'active'),
('BIN-010', 28.6500, 77.2330, 'Lajpat Nagar', 'Zone-D', 100, 78.4, 'general', 'active'),
('BIN-011', 28.6395, 77.2510, 'Greater Kailash', 'Zone-D', 150, 35.0, 'recyclable', 'active'),
('BIN-012', 28.6270, 77.2570, 'Defence Colony', 'Zone-D', 100, 85.6, 'hazardous', 'active'),
('BIN-013', 28.6620, 77.2280, 'Karol Bagh', 'Zone-A', 100, 60.2, 'general', 'maintenance'),
('BIN-014', 28.6700, 77.2100, 'Shadipur', 'Zone-B', 120, 48.7, 'organic', 'active'),
('BIN-015', 28.6580, 77.2450, 'Friends Colony', 'Zone-D', 100, 95.0, 'general', 'overflowing'),
('BIN-016', 28.6450, 77.2000, 'Daryaganj', 'Zone-A', 100, 15.3, 'recyclable', 'active'),
('BIN-017', 28.6200, 77.2150, 'ITO', 'Zone-A', 150, 42.8, 'general', 'active'),
('BIN-018', 28.5950, 77.2400, 'Saket', 'Zone-C', 100, 70.1, 'organic', 'active'),
('BIN-019', 28.6750, 77.2350, 'Punjabi Bagh', 'Zone-B', 120, 58.9, 'general', 'active'),
('BIN-020', 28.6350, 77.2680, 'Kotla', 'Zone-D', 100, 33.4, 'recyclable', 'active');

-- Trucks
INSERT INTO trucks (truck_code, plate_number, model, capacity_kg, current_load_kg, fuel_capacity_liters, current_fuel_liters, fuel_type, status, latitude, longitude) VALUES
('TRK-001', 'DL-01-AA-1234', 'Tata Ace Gold', 5000, 1200, 100, 75.5, 'diesel', 'available', 28.6200, 77.2100),
('TRK-002', 'DL-01-BB-5678', 'Mahindra Bolero Pikup', 3500, 2800, 80, 45.0, 'diesel', 'on_route', 28.6400, 77.2300),
('TRK-003', 'DL-01-CC-9012', 'Eicher Pro 2049', 8000, 0, 150, 140.0, 'diesel', 'available', 28.6100, 77.2050),
('TRK-004', 'DL-01-DD-3456', 'Ashok Leyland Dost', 2500, 1800, 60, 30.0, 'cng', 'on_route', 28.5900, 77.2400),
('TRK-005', 'DL-01-EE-7890', 'Tata Ultra', 6000, 5200, 120, 20.0, 'diesel', 'maintenance', 28.6500, 77.2350),
('TRK-006', 'DL-01-FF-1122', 'Eicher Skyline EV', 4000, 900, 0, 0, 'electric', 'available', 28.6300, 77.2200),
('TRK-007', 'DL-01-GG-3344', 'Tata Signa', 10000, 3500, 200, 180.0, 'diesel', 'available', 28.6600, 77.2150),
('TRK-008', 'DL-01-HH-5566', 'Mahindra Furio 7', 4500, 4100, 90, 55.0, 'diesel', 'on_route', 28.6150, 77.2450);

-- Drivers
INSERT INTO drivers (user_id, employee_id, license_number, license_expiry, assigned_truck_id, shift_start, shift_end, status) VALUES
(3, 'EMP-001', 'DL-2020-12345', '2027-06-30', 1, '06:00:00', '14:00:00', 'active'),
(4, 'EMP-002', 'DL-2019-67890', '2026-12-31', 2, '14:00:00', '22:00:00', 'on_duty'),
(5, 'EMP-003', 'DL-2021-11111', '2028-03-15', 4, '06:00:00', '14:00:00', 'on_duty');

-- Routes
INSERT INTO routes (route_code, route_name, zone, assigned_truck_id, assigned_driver_id, planned_distance_km, estimated_duration_min, scheduled_date, scheduled_start, status, optimization_score, fuel_estimate_liters) VALUES
('RT-001', 'Zone-A Morning Collection', 'Zone-A', 1, 1, 18.5, 120, CURDATE(), '06:30:00', 'planned', 87.5, 8.2),
('RT-002', 'Zone-B Morning Collection', 'Zone-B', 2, 2, 22.3, 150, CURDATE(), '07:00:00', 'in_progress', 92.1, 10.5),
('RT-003', 'Zone-C Collection', 'Zone-C', 4, 3, 15.8, 95, CURDATE(), '06:00:00', 'in_progress', 78.3, 6.8),
('RT-004', 'Zone-D Afternoon Route', 'Zone-D', 7, NULL, 25.0, 160, CURDATE(), '14:00:00', 'planned', 85.0, 12.0),
('RT-005', 'Overflow Priority Collection', 'Zone-A', 6, NULL, 8.2, 45, CURDATE(), '08:00:00', 'planned', 95.0, 0.0);

-- Route Bins
INSERT INTO route_bins (route_id, bin_id, sequence_order, estimated_arrival, collection_status) VALUES
(1, 1, 1, '06:45:00', 'pending'),
(1, 2, 2, '07:00:00', 'pending'),
(1, 3, 3, '07:20:00', 'pending'),
(1, 16, 4, '07:45:00', 'pending'),
(1, 17, 5, '08:10:00', 'pending'),
(2, 4, 1, '07:15:00', 'collected'),
(2, 5, 2, '07:35:00', 'collected'),
(2, 6, 3, '08:00:00', 'pending'),
(2, 14, 4, '08:25:00', 'pending'),
(2, 19, 5, '08:50:00', 'pending'),
(3, 7, 1, '06:15:00', 'collected'),
(3, 8, 2, '06:40:00', 'collected'),
(3, 9, 3, '07:05:00', 'pending'),
(3, 18, 4, '07:30:00', 'pending'),
(5, 3, 1, '08:10:00', 'pending'),
(5, 6, 2, '08:30:00', 'pending'),
(5, 15, 3, '08:50:00', 'pending');

-- Collection History (past 30 days sample)
INSERT INTO collection_history (bin_id, truck_id, driver_id, route_id, waste_collected_kg, bin_fill_before, bin_fill_after, collection_time, duration_seconds) VALUES
(1, 1, 1, 1, 85.5, 85.5, 5.0, DATE_SUB(NOW(), INTERVAL 1 DAY), 180),
(2, 1, 1, 1, 72.3, 72.3, 3.0, DATE_SUB(NOW(), INTERVAL 1 DAY), 150),
(3, 2, 2, 2, 130.0, 100.0, 2.0, DATE_SUB(NOW(), INTERVAL 1 DAY), 240),
(4, 2, 2, 2, 55.0, 55.0, 5.0, DATE_SUB(NOW(), INTERVAL 1 DAY), 120),
(5, 4, 3, 3, 68.0, 68.0, 4.0, DATE_SUB(NOW(), INTERVAL 1 DAY), 160),
(7, 4, 3, 3, 120.0, 80.0, 3.0, DATE_SUB(NOW(), INTERVAL 1 DAY), 200),
(1, 1, 1, 1, 90.0, 90.0, 2.0, DATE_SUB(NOW(), INTERVAL 2 DAY), 195),
(3, 2, 2, 2, 140.0, 100.0, 5.0, DATE_SUB(NOW(), INTERVAL 2 DAY), 260),
(6, 2, 2, 2, 88.0, 88.0, 3.0, DATE_SUB(NOW(), INTERVAL 2 DAY), 175),
(10, 7, NULL, 4, 72.0, 72.0, 6.0, DATE_SUB(NOW(), INTERVAL 2 DAY), 145),
(1, 1, 1, 1, 78.0, 78.0, 4.0, DATE_SUB(NOW(), INTERVAL 3 DAY), 170),
(2, 1, 1, 1, 65.0, 65.0, 3.0, DATE_SUB(NOW(), INTERVAL 3 DAY), 140),
(5, 4, 3, 3, 70.0, 70.0, 5.0, DATE_SUB(NOW(), INTERVAL 3 DAY), 155),
(8, 4, 3, 3, 60.0, 60.0, 3.0, DATE_SUB(NOW(), INTERVAL 3 DAY), 130),
(12, 7, NULL, 4, 80.0, 80.0, 4.0, DATE_SUB(NOW(), INTERVAL 3 DAY), 165),
(3, 2, 2, 2, 135.0, 100.0, 3.0, DATE_SUB(NOW(), INTERVAL 4 DAY), 250),
(4, 2, 2, 2, 50.0, 50.0, 2.0, DATE_SUB(NOW(), INTERVAL 4 DAY), 110),
(7, 1, 1, 1, 95.0, 95.0, 5.0, DATE_SUB(NOW(), INTERVAL 4 DAY), 190),
(9, 4, 3, 3, 40.0, 40.0, 2.0, DATE_SUB(NOW(), INTERVAL 4 DAY), 95),
(11, 7, NULL, 4, 60.0, 60.0, 3.0, DATE_SUB(NOW(), INTERVAL 4 DAY), 125);

-- Sensor Readings (simulated IoT data)
INSERT INTO sensor_readings (bin_id, fill_level, temperature, weight_kg, battery_level, reading_time) VALUES
(1, 45.5, 32.1, 45.5, 88.0, NOW()),
(2, 72.3, 33.5, 72.3, 75.0, NOW()),
(3, 88.1, 35.2, 132.2, 62.0, NOW()),
(4, 30.0, 30.8, 30.0, 91.0, NOW()),
(5, 55.8, 31.9, 66.9, 85.0, NOW()),
(6, 91.2, 34.1, 91.2, 45.0, NOW()),
(7, 40.3, 33.0, 60.5, 82.0, NOW()),
(8, 67.9, 32.7, 67.9, 70.0, NOW()),
(9, 22.5, 31.2, 27.0, 95.0, NOW()),
(10, 78.4, 34.5, 78.4, 58.0, NOW()),
(1, 42.0, 31.8, 42.0, 87.5, DATE_SUB(NOW(), INTERVAL 1 HOUR)),
(2, 68.0, 33.2, 68.0, 74.5, DATE_SUB(NOW(), INTERVAL 1 HOUR)),
(3, 85.0, 34.8, 127.5, 61.5, DATE_SUB(NOW(), INTERVAL 1 HOUR)),
(1, 38.5, 31.5, 38.5, 87.0, DATE_SUB(NOW(), INTERVAL 2 HOUR)),
(3, 82.0, 34.5, 123.0, 61.0, DATE_SUB(NOW(), INTERVAL 2 HOUR)),
(6, 88.0, 33.8, 88.0, 44.5, DATE_SUB(NOW(), INTERVAL 2 HOUR));

-- Fuel Logs
INSERT INTO fuel_logs (truck_id, driver_id, fuel_liters, cost_per_liter, total_cost, odometer_km, station_name) VALUES
(1, 1, 80.0, 96.50, 7720.00, 15230, 'HP Petrol Pump, CP'),
(2, 2, 60.0, 96.50, 5790.00, 12100, 'IOCL Station, RK Puram'),
(4, 3, 50.0, 96.50, 4825.00, 8900, 'BPCL Station, Nehru Place'),
(1, 1, 75.0, 95.80, 7185.00, 15800, 'HP Petrol Pump, CP'),
(7, NULL, 120.0, 96.50, 11580.00, 22500, 'IOCL Station, Karol Bagh');

-- Maintenance Records
INSERT INTO maintenance_records (truck_id, maintenance_type, description, cost, start_date, end_date, status) VALUES
(5, 'repair', 'Engine overhaul and brake pad replacement', 45000.00, DATE_SUB(CURDATE(), INTERVAL 3 DAY), DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'in_progress'),
(3, 'routine', 'Regular oil change and filter replacement', 3500.00, DATE_ADD(CURDATE(), INTERVAL 5 DAY), NULL, 'scheduled'),
(1, 'inspection', 'Annual fitness certificate inspection', 1500.00, DATE_ADD(CURDATE(), INTERVAL 10 DAY), NULL, 'scheduled');

-- Notifications
INSERT INTO notifications (user_id, title, message, notification_type, priority, is_read) VALUES
(1, 'Bin Overflow Alert', 'BIN-003 at Rajiv Chowk has reached 88.1% capacity. Immediate collection required.', 'overflow', 'high', FALSE),
(1, 'Bin Overflow Alert', 'BIN-006 at R K Puram has reached 91.2% capacity. Immediate collection required.', 'overflow', 'critical', FALSE),
(1, 'Bin Overflow Alert', 'BIN-015 at Friends Colony has reached 95.0% capacity. Immediate collection required.', 'overflow', 'critical', FALSE),
(1, 'Truck Maintenance', 'TRK-005 is under maintenance. Estimated completion: 2 days.', 'maintenance', 'medium', TRUE),
(2, 'Route Update', 'Zone-B morning route is in progress. 2/5 bins collected.', 'route_update', 'low', FALSE),
(1, 'Fuel Warning', 'TRK-005 fuel level at 16.7%. Refueling needed soon.', 'alert', 'high', FALSE);

-- AI Predictions
INSERT INTO waste_predictions (bin_id, predicted_fill_level, predicted_collection_date, confidence_score, model_version) VALUES
(1, 92.0, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 0.8750, 'v1.0'),
(2, 95.5, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 0.8200, 'v1.0'),
(3, 100.0, CURDATE(), 0.9100, 'v1.0'),
(4, 78.0, DATE_ADD(CURDATE(), INTERVAL 2 DAY), 0.7900, 'v1.0'),
(5, 88.0, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 0.8500, 'v1.0'),
(7, 85.0, DATE_ADD(CURDATE(), INTERVAL 2 DAY), 0.8100, 'v1.0'),
(8, 95.0, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 0.8800, 'v1.0'),
(10, 98.0, CURDATE(), 0.9300, 'v1.0'),
(15, 100.0, CURDATE(), 0.9500, 'v1.0');
