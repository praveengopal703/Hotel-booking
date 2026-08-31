package com.hotelbooking.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hotelbooking.entity.Booking;
import com.hotelbooking.entity.BookingStatus;
import com.hotelbooking.entity.Room;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByRoom(Room room);

    List<Booking> findByBookingStatus(BookingStatus bookingStatus);

    List<Booking> findByUserId(Long userId);
}