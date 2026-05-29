CREATE DATABASE IF NOT EXISTS SCMS;
USE SCMS;

CREATE TABLE IF NOT EXISTS supplier (
  id INT AUTO_INCREMENT PRIMARY KEY,
  supplierCode VARCHAR(50) UNIQUE NOT NULL,
  supplierName VARCHAR(100) NOT NULL,
  telephone VARCHAR(30),
  address VARCHAR(255),
  email VARCHAR(100),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS shipment (
  id INT AUTO_INCREMENT PRIMARY KEY,
  shipmentNumber VARCHAR(50) UNIQUE NOT NULL,
  shipmentDate DATE NOT NULL,
  shipmentStatus VARCHAR(50) NOT NULL,
  destination VARCHAR(150) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS delivery (
  id INT AUTO_INCREMENT PRIMARY KEY,
  deliveryCode VARCHAR(50) UNIQUE NOT NULL,
  deliveryDate DATE NOT NULL,
  quantityDelivered INT NOT NULL,
  deliveryStatus VARCHAR(50) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO supplier (supplierCode, supplierName, telephone, address, email)
VALUES
  ('SUP-001', 'Rwanda Supply Hub', '0788000001', 'Kigali', 'hub@example.com'),
  ('SUP-002', 'Musanze Traders', '0788000002', 'Musanze', 'musanze@example.com');

INSERT IGNORE INTO shipment (shipmentNumber, shipmentDate, shipmentStatus, destination)
VALUES
  ('SHIP-001', '2026-05-20', 'In Transit', 'Kigali'),
  ('SHIP-002', '2026-05-22', 'Delivered', 'Musanze');

INSERT IGNORE INTO delivery (deliveryCode, deliveryDate, quantityDelivered, deliveryStatus)
VALUES
  ('DEL-001', '2026-05-21', 120, 'Completed'),
  ('DEL-002', '2026-05-24', 80, 'Pending');
