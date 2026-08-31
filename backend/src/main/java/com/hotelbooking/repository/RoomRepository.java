package com.hotelbooking.repository;

import com.hotelbooking.entity.Room;
import com.hotelbooking.entity.RoomStatus;
import com.hotelbooking.entity.RoomType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface RoomRepository extends JpaRepository<Room, Long> {

    List<Room> findByStatus(RoomStatus status);

    @Query("""
        SELECT r
        FROM Room r
        WHERE r.status = com.hotelbooking.entity.RoomStatus.AVAILABLE

        AND r.capacity >= :guests

        AND (
            :roomType IS NULL
            OR r.roomType = :roomType
        )

        AND NOT EXISTS (
            SELECT b.id
            FROM Booking b
            WHERE b.room = r
            AND b.bookingStatus IN (com.hotelbooking.entity.BookingStatus.CONFIRMED,
                                  com.hotelbooking.entity.BookingStatus.PENDING)
            AND b.checkInDate < :checkOutDate
            AND b.checkOutDate > :checkInDate
        )
        """)
    List<Room> findAvailableRooms(
            @Param("checkInDate") LocalDate checkInDate,
            @Param("checkOutDate") LocalDate checkOutDate,
            @Param("guests") Integer guests,
            @Param("roomType") RoomType roomType
    );
}