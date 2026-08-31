-- Insert Admin User (Password: Admin@123, encrypted)
INSERT INTO users (first_name, last_name, email, password, phone, address, role, active, created_at, updated_at)
SELECT 'System', 'Admin', 'admin@luxyhotel.com', '$2a$10$2NbsGcFtccZzHlTwIEKL5uNv12ia4beztA5VppBHEfiRuvSyAz/J2', '1234567890', 'Admin Address', 'ROLE_ADMIN', true, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@luxyhotel.com');

UPDATE users
SET role = 'ROLE_ADMIN', active = true
WHERE email = 'admin@luxyhotel.com';

-- Insert Customer User (Password: Customer@123, encrypted)
INSERT IGNORE INTO users (id, first_name, last_name, email, password, phone, address, role, active, created_at, updated_at) 
VALUES (2, 'John', 'Doe', 'customer@luxyhotel.com', '$2a$10$QOa6N5C2hD7xXvJ3iYp9IuD4TjXo9yU1L3eZqY5mX9B6V2lK0F2Gq', '0987654321', 'Customer Address', 'ROLE_CUSTOMER', true, NOW(), NOW());

-- Insert Rooms
INSERT IGNORE INTO rooms (id, room_number, title, description, room_type, price_per_night, capacity, bed_type, floor, room_size, amenities, status, image_url, created_at, updated_at) VALUES 
(1, '101', 'Standard Room', 'Cozy room for 2.', 'STANDARD', 2500.00, 2, 'Queen', 1, 200.0, 'Free Wi-Fi, Air Conditioning, TV', 'AVAILABLE', '/images/standard.jpg', NOW(), NOW()),
(2, '102', 'Standard Room', 'Cozy room for 2 with view.', 'STANDARD', 2800.00, 2, 'Queen', 1, 200.0, 'Free Wi-Fi, Air Conditioning, TV', 'AVAILABLE', '/images/standard2.jpg', NOW(), NOW()),
(3, '201', 'Deluxe Room', 'Spacious deluxe room.', 'DELUXE', 4000.00, 2, 'King', 2, 350.0, 'Free Wi-Fi, AC, Mini Bar', 'AVAILABLE', '/images/deluxe.jpg', NOW(), NOW()),
(4, '202', 'Deluxe Room', 'Spacious deluxe room with balcony.', 'DELUXE', 4500.00, 3, 'King', 2, 400.0, 'Free Wi-Fi, AC, Mini Bar, Balcony', 'AVAILABLE', '/images/deluxe2.jpg', NOW(), NOW()),
(5, '301', 'Suite', 'Luxurious suite.', 'SUITE', 6500.00, 4, 'King', 3, 600.0, 'Wi-Fi, AC, TV, Mini Bar, Jacuzzi', 'AVAILABLE', '/images/suite.jpg', NOW(), NOW()),
(6, '302', 'Suite', 'Premium luxurious suite.', 'SUITE', 7000.00, 4, 'King', 3, 650.0, 'Wi-Fi, AC, TV, Mini Bar, Jacuzzi, View', 'AVAILABLE', '/images/suite2.jpg', NOW(), NOW()),
(7, '401', 'Family Room', 'Large room for families.', 'FAMILY', 5500.00, 5, '2 Queen', 4, 800.0, 'Wi-Fi, AC, 2 TVs, Kitchenette', 'AVAILABLE', '/images/family.jpg', NOW(), NOW()),
(8, '501', 'Presidential Suite', 'The ultimate luxury.', 'PRESIDENTIAL', 12000.00, 6, '2 King', 5, 1200.0, 'All Amenities included, Butler service', 'AVAILABLE', '/images/presidential.jpg', NOW(), NOW());
