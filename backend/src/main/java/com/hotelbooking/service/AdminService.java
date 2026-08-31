package com.hotelbooking.service;

import com.hotelbooking.entity.BookingStatus;
import com.hotelbooking.entity.PaymentStatus;
import com.hotelbooking.repository.BookingRepository;
import com.hotelbooking.repository.RoomRepository;
import com.hotelbooking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;
    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        
        long totalUsers = userRepository.count();
        long totalRooms = roomRepository.count();
        
        var bookings = bookingRepository.findAll();
        long totalBookings = bookings.size();
        
        long pending = bookings.stream().filter(b -> b.getBookingStatus() == BookingStatus.PENDING).count();
        long confirmed = bookings.stream().filter(b -> b.getBookingStatus() == BookingStatus.CONFIRMED).count();
        long completed = bookings.stream().filter(b -> b.getBookingStatus() == BookingStatus.COMPLETED).count();
        long cancelled = bookings.stream().filter(b -> b.getBookingStatus() == BookingStatus.CANCELLED).count();
        
        BigDecimal totalRevenue = bookings.stream()
                .filter(b -> b.getPaymentStatus() == PaymentStatus.PAID)
                .map(b -> b.getTotalAmount())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        stats.put("totalUsers", totalUsers);
        stats.put("totalRooms", totalRooms);
        stats.put("totalBookings", totalBookings);
        stats.put("totalRevenue", totalRevenue);
        
        Map<String, Long> statusCounts = new HashMap<>();
        statusCounts.put("PENDING", pending);
        statusCounts.put("CONFIRMED", confirmed);
        statusCounts.put("COMPLETED", completed);
        statusCounts.put("CANCELLED", cancelled);
        stats.put("bookingStatusCounts", statusCounts);
        
        return stats;
    }
}
