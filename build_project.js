const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const backendDir = path.join(projectRoot, 'backend');
const frontendDir = path.join(projectRoot, 'frontend');

// Helper to ensure dir exists
function ensureDirSync(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

// Helper to write file
function writeFile(filePath, content) {
  ensureDirSync(path.dirname(filePath));
  fs.writeFileSync(filePath, content.trim() + '\n', 'utf8');
  console.log(`Created: ${filePath}`);
}

const files = {
  // BACKEND: DTOs
  'backend/src/main/java/com/hotelbooking/dto/RoomResponse.java': `
package com.hotelbooking.dto;
import com.hotelbooking.entity.RoomStatus;
import com.hotelbooking.entity.RoomType;
import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
@Data @Builder
public class RoomResponse {
    private Long id; private String roomNumber; private String title; private String description;
    private RoomType roomType; private BigDecimal pricePerNight; private Integer capacity;
    private String bedType; private Integer floor; private Double roomSize; private String amenities;
    private String imageUrl; private RoomStatus status;
}
  `,
  
  // BACKEND: SERVICES
  'backend/src/main/java/com/hotelbooking/service/RoomService.java': `
package com.hotelbooking.service;
import com.hotelbooking.dto.RoomResponse;
import com.hotelbooking.entity.Room;
import com.hotelbooking.entity.RoomStatus;
import com.hotelbooking.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;
@Service @RequiredArgsConstructor
public class RoomService {
    private final RoomRepository roomRepository;
    public List<RoomResponse> getAllAvailableRooms() {
        return roomRepository.findByStatus(RoomStatus.AVAILABLE).stream()
                .map(this::mapToResponse).collect(Collectors.toList());
    }
    private RoomResponse mapToResponse(Room room) {
        return RoomResponse.builder().id(room.getId()).roomNumber(room.getRoomNumber()).title(room.getTitle())
                .description(room.getDescription()).roomType(room.getRoomType()).pricePerNight(room.getPricePerNight())
                .capacity(room.getCapacity()).bedType(room.getBedType()).floor(room.getFloor())
                .roomSize(room.getRoomSize()).amenities(room.getAmenities()).imageUrl(room.getImageUrl())
                .status(room.getStatus()).build();
    }
}
  `,

  // BACKEND: CONTROLLERS
  'backend/src/main/java/com/hotelbooking/controller/RoomController.java': `
package com.hotelbooking.controller;
import com.hotelbooking.dto.RoomResponse;
import com.hotelbooking.service.RoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/api/rooms") @RequiredArgsConstructor @CrossOrigin("*")
public class RoomController {
    private final RoomService roomService;
    @GetMapping("/available")
    public ResponseEntity<List<RoomResponse>> getAvailableRooms() {
        return ResponseEntity.ok(roomService.getAllAvailableRooms());
    }
}
  `,

  // FRONTEND: SETUP
  'frontend/package.json': `
{
  "name": "luxy-hotel-frontend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "axios": "^1.6.8",
    "next": "14.2.3",
    "react": "^18",
    "react-dom": "^18"
  }
}
  `,
  'frontend/next.config.js': `
module.exports = {
  reactStrictMode: true,
  env: { NEXT_PUBLIC_API_URL: 'http://localhost:8080/api' }
}
  `,
  'frontend/styles/globals.css': `
:root { --primary: #1f2937; --secondary: #c8a96b; --background: #f8f8f8; --text: #222; }
body { margin: 0; padding: 0; font-family: 'Inter', sans-serif; background-color: var(--background); color: var(--text); }
a { text-decoration: none; color: inherit; }
* { box-sizing: border-box; }
  `,
  'frontend/pages/_app.js': `
import '../styles/globals.css';
export default function App({ Component, pageProps }) {
  return <Component {...pageProps} />
}
  `,
  'frontend/pages/index.js': `
import Head from 'next/head';
export default function Home() {
  return (
    <div>
      <Head><title>LUXY HOTEL | Experience Comfort</title></Head>
      <main style={{ textAlign: 'center', padding: '50px' }}>
        <h1 style={{ color: 'var(--primary)' }}>Welcome to LUXY HOTEL</h1>
        <p>Experience Comfort. Stay Beautiful.</p>
        <a href="/rooms" style={{ padding: '10px 20px', background: 'var(--secondary)', color: '#fff', borderRadius: '5px' }}>View Rooms</a>
      </main>
    </div>
  )
}
  `,
  'frontend/pages/rooms.js': `
import { useEffect, useState } from 'react';
import axios from 'axios';
export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  useEffect(() => {
    axios.get(process.env.NEXT_PUBLIC_API_URL + '/rooms/available')
      .then(res => setRooms(res.data)).catch(err => console.error(err));
  }, []);
  return (
    <div style={{ padding: '20px' }}>
      <h1>Available Rooms</h1>
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        {rooms.map(room => (
          <div key={room.id} style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '8px' }}>
            <h2>{room.title}</h2>
            <p>Type: {room.roomType}</p>
            <p>Price: ₹{room.pricePerNight} / night</p>
          </div>
        ))}
      </div>
    </div>
  )
}
  `,
  'README.md': `
# LUXY HOTEL - Hotel Booking Management System

## Prerequisites
- Java 17+
- MySQL Server (running on localhost:3306)
- Node.js (v18+)

## Setup Instructions

### 1. Database Setup
Create the database in MySQL:
\`\`\`sql
CREATE DATABASE hotel_booking_db;
\`\`\`

### 2. Backend Setup
Navigate to the \`backend\` directory:
\`\`\`bash
cd backend
mvn clean install
mvn spring-boot:run
\`\`\`
The backend will run on \`http://localhost:8080\`.

### 3. Frontend Setup
Navigate to the \`frontend\` directory:
\`\`\`bash
cd frontend
npm install
npm run dev
\`\`\`
The frontend will run on \`http://localhost:3000\`.
  `
};

console.log('Building project structure...');

for (const [relativePath, content] of Object.entries(files)) {
  const absolutePath = path.join(projectRoot, relativePath);
  writeFile(absolutePath, content);
}

console.log('Build script completed successfully! Run `npm install` in frontend and `mvn spring-boot:run` in backend.');
