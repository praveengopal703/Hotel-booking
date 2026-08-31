# LUXY HOTEL — Hotel Booking Management System

## 1. Project Overview
LUXY HOTEL is a premium hotel booking management system built with Spring Boot (Java 17) and Next.js 14.2.3. It supports customer reservations, an admin dashboard, and simulated payment processing.

## 2. Features
- User Authentication (JWT)
- Role-based Access (Admin / Customer)
- Browse and search rooms by date/availability
- Room Details & Reviews
- Secure Booking and simulated Payment
- Admin Room & Booking Management
- User Dashboard

## 3. Technology Stack
- **Backend:** Java 17, Spring Boot 3.x, Spring Data JPA, Spring Security, JWT, Maven
- **Database:** MySQL
- **Frontend:** Next.js 14.2.3 (Pages Router), React 18, CSS Modules, Axios

## 4. Requirements
- Java 17
- Node.js 18+
- MySQL 8.x
- Maven

## 5. MySQL Setup
Run the following in your MySQL instance to create the database:
```sql
CREATE DATABASE IF NOT EXISTS hotel_booking_db;
```

## 6. Environment Variables
### Backend (`backend/.env`)
```properties
DB_USERNAME=root
DB_PASSWORD=your_password
JWT_SECRET=your_jwt_secret
```
### Frontend (`frontend/.env`)
```properties
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

## 7. Backend Setup
1. `cd backend`
2. Create `.env` from `.env.example`
3. Run `mvn clean install`
4. Run `mvn spring-boot:run`

## 8. Frontend Setup
1. `cd frontend`
2. Create `.env` from `.env.example`
3. Run `npm install`
4. Run `npm run dev`

## 9. How to Run
Use the provided startup scripts:
- `start-backend.bat`
- `start-frontend.bat`
- `start-project.bat` (Starts both in separate windows)

## 10. Default Admin Credentials
- **Email:** admin@luxyhotel.com
- **Password:** Admin@123

## 11. Default Customer Credentials
- **Email:** customer@luxyhotel.com
- **Password:** Customer@123

## 12. API Overview
- `POST /api/auth/register` - Register customer
- `POST /api/auth/login` - Login
- `GET /api/rooms` - Get all rooms
- `GET /api/rooms/available` - Get available rooms for dates
- `POST /api/bookings` - Create booking

## 13. Project Structure
```text
Hotel-Booking/
├── backend/
├── frontend/
├── start-project.bat
└── README.md
```

## 14. Troubleshooting
- Ensure MySQL is running on port 3306.
- Ensure backend runs on 8080, frontend on 3000.
- If the frontend fails to fetch data, check CORS configuration in `application.properties`.

## 15. Common MySQL Errors
- **Communications link failure:** MySQL server is not running or credentials are wrong.
- **Table doesn't exist:** Allow Spring Boot to create the schema by setting `spring.jpa.hibernate.ddl-auto=update`.

## 16. Common Frontend Errors
- **ECONNREFUSED:** Backend is not running.
- **CORS Error:** Verify `app.cors.allowed-origins` in the backend properties.
