package com.hotelbooking.controller;

import com.hotelbooking.dto.RoomRequest;
import com.hotelbooking.entity.RoomType;
import com.hotelbooking.service.RoomService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/rooms")
@RequiredArgsConstructor

public class RoomController {

    private final RoomService roomService;

    @GetMapping
    public ResponseEntity<?> getAllRooms() {
        return ResponseEntity.ok(roomService.getAllRooms());
    }

    @GetMapping("/available")
    public ResponseEntity<?> getAvailableRooms(
            @RequestParam(required = false) @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) java.time.LocalDate checkInDate,
            @RequestParam(required = false) @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) java.time.LocalDate checkOutDate,
            @RequestParam(required = false, defaultValue = "1") Integer guests,
            @RequestParam(required = false) String roomType) {
        RoomType selectedRoomType = parseRoomType(roomType);

        if (checkInDate != null && checkOutDate != null) {
            return ResponseEntity.ok(roomService.getAvailableRoomsByDate(
                    checkInDate,
                    checkOutDate,
                    guests,
                    selectedRoomType
            ));
        }
        return ResponseEntity.ok(roomService.getAvailableRooms(selectedRoomType));
    }

    private RoomType parseRoomType(String roomType) {
        if (roomType == null || roomType.isBlank()) {
            return null;
        }

        String normalizedType = roomType.trim().toUpperCase();

        if ("LUXURY".equals(normalizedType)) {
            return RoomType.PRESIDENTIAL;
        }

        return RoomType.valueOf(normalizedType);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getRoomById(@PathVariable Long id) {
        return ResponseEntity.ok(roomService.getRoomById(id));
    }

    // Admin Endpoints
    @PostMapping
    public ResponseEntity<?> createRoom(@Valid @RequestBody RoomRequest request) {
        return ResponseEntity.ok(roomService.createRoom(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateRoom(@PathVariable Long id, @Valid @RequestBody RoomRequest request) {
        return ResponseEntity.ok(roomService.updateRoom(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteRoom(@PathVariable Long id) {
        roomService.deleteRoom(id);
        return ResponseEntity.ok("Room deleted successfully");
    }
}
