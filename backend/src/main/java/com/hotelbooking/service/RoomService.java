package com.hotelbooking.service;

import com.hotelbooking.dto.RoomRequest;
import com.hotelbooking.entity.Room;
import com.hotelbooking.entity.RoomStatus;
import com.hotelbooking.entity.RoomType;
import com.hotelbooking.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RoomService {

    private final RoomRepository roomRepository;

    public List<Room> getAllRooms() {
        return roomRepository.findAll();
    }

    public List<Room> getAvailableRooms() {
        return getAvailableRooms(null);
    }

    public List<Room> getAvailableRooms(RoomType roomType) {
        return roomRepository.findAll().stream()
                .filter(room -> room.getStatus() == RoomStatus.AVAILABLE)
                .filter(room -> roomType == null || room.getRoomType() == roomType)
                .collect(Collectors.toList());
    }

    public List<Room> getAvailableRoomsByDate(java.time.LocalDate checkIn, java.time.LocalDate checkOut, Integer guests) {
        return getAvailableRoomsByDate(checkIn, checkOut, guests, null);
    }

    public List<Room> getAvailableRoomsByDate(java.time.LocalDate checkIn, java.time.LocalDate checkOut, Integer guests, RoomType roomType) {
        return roomRepository.findAll().stream()
                .filter(room -> room.getStatus() == RoomStatus.AVAILABLE)
                .filter(room -> room.getCapacity() >= guests)
                .filter(room -> roomType == null || room.getRoomType() == roomType)
                .filter(room -> isRoomAvailableForDates(room, checkIn, checkOut))
                .collect(Collectors.toList());
    }

    private boolean isRoomAvailableForDates(Room room, java.time.LocalDate checkIn, java.time.LocalDate checkOut) {
        if (room.getBookings() == null) return true;
        return room.getBookings().stream()
                .filter(b -> b.getBookingStatus() != com.hotelbooking.entity.BookingStatus.CANCELLED)
                .noneMatch(b -> 
                        (checkIn.isBefore(b.getCheckOutDate()) && 
                         checkOut.isAfter(b.getCheckInDate()))
                );
    }

    public Room getRoomById(Long id) {
        return roomRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Room not found"));
    }

    @Transactional
    public Room createRoom(RoomRequest request) {
        Room room = Room.builder()
                .roomNumber(request.getRoomNumber())
                .title(request.getTitle())
                .description(request.getDescription())
                .roomType(request.getRoomType())
                .pricePerNight(request.getPricePerNight())
                .capacity(request.getCapacity())
                .bedType(request.getBedType())
                .roomSize(request.getRoomSize())
                .floor(request.getFloor())
                .amenities(request.getAmenities())
                .imageUrl(request.getImageUrl())
                .status(request.getStatus() != null ? request.getStatus() : RoomStatus.AVAILABLE)
                .build();
        return roomRepository.save(room);
    }

    @Transactional
    public Room updateRoom(Long id, RoomRequest request) {
        Room room = getRoomById(id);
        room.setRoomNumber(request.getRoomNumber());
        room.setTitle(request.getTitle());
        room.setDescription(request.getDescription());
        room.setRoomType(request.getRoomType());
        room.setPricePerNight(request.getPricePerNight());
        room.setCapacity(request.getCapacity());
        room.setBedType(request.getBedType());
        room.setRoomSize(request.getRoomSize());
        room.setFloor(request.getFloor());
        room.setAmenities(request.getAmenities());
        room.setImageUrl(request.getImageUrl());
        if (request.getStatus() != null) {
            room.setStatus(request.getStatus());
        }
        return roomRepository.save(room);
    }

    @Transactional
    public void deleteRoom(Long id) {
        Room room = getRoomById(id);
        if (room.getBookings() != null && !room.getBookings().isEmpty()) {
            room.setStatus(RoomStatus.INACTIVE);
            roomRepository.save(room);
        } else {
            roomRepository.deleteById(id);
        }
    }
}
