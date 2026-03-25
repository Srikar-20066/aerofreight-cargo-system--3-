CREATE DATABASE IF NOT EXISTS aerofreight;
USE aerofreight;

CREATE TABLE routes (
  id VARCHAR(10) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  origin VARCHAR(100) NOT NULL,
  destination VARCHAR(100) NOT NULL,
  base_rate DECIMAL(10,2) NOT NULL,
  distance_km INT NOT NULL,
  transit_days INT NOT NULL
);

CREATE TABLE shipments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  awb VARCHAR(20) UNIQUE NOT NULL,
  shipper_name VARCHAR(100),
  shipper_address TEXT,
  consignee_name VARCHAR(100),
  consignee_address TEXT,
  origin VARCHAR(100),
  destination VARCHAR(100),
  route_id VARCHAR(10),
  weight DECIMAL(8,2),
  length DECIMAL(8,2),
  width DECIMAL(8,2),
  height DECIMAL(8,2),
  is_express BOOLEAN DEFAULT FALSE,
  status INT DEFAULT 0,
  total_price DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (route_id) REFERENCES routes(id)
);

CREATE TABLE checkpoint_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  awb VARCHAR(20) NOT NULL,
  checkpoint_name VARCHAR(100),
  timestamp VARCHAR(50),
  agent VARCHAR(100),
  location VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (awb) REFERENCES shipments(awb)
);

CREATE TABLE staff (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100),
  role ENUM('staff','admin') DEFAULT 'staff'
);

-- Seed routes
INSERT INTO routes VALUES
  ('R001','Mumbai–Dubai Express','Mumbai','Dubai',4.20,2200,2),
  ('R002','Delhi–London Cargo','Delhi','London',6.80,6700,5),
  ('R003','Chennai–Singapore','Chennai','Singapore',3.90,3300,3),
  ('R004','Bangalore–Frankfurt','Bangalore','Frankfurt',7.50,7900,6),
  ('R005','Hyderabad–New York','Hyderabad','New York',9.20,13500,9),
  ('R006','Kolkata–Tokyo','Kolkata','Tokyo',5.60,5800,4),
  ('R007','Ahmedabad–Sydney','Ahmedabad','Sydney',8.10,10200,7),
  ('R008','Pune–Toronto','Pune','Toronto',8.80,12400,8);

-- Seed one admin staff account (password: Admin@123)
INSERT INTO staff (email, password_hash, name, role) VALUES
  ('admin@aerofreight.com','$2a$10$Xk9G5z1QwXkZpL2Vn3RmXeHb4YdT7aK8sJ0MpN6vC3uR5tW2oD4qO','Admin User','admin');
