package com.hotelbooking.service;

import com.hotelbooking.dto.BookingRequest;
import com.hotelbooking.entity.*;
import com.hotelbooking.repository.BookingRepository;
import com.hotelbooking.repository.PaymentRepository;
import com.hotelbooking.repository.RoomRepository;
import com.hotelbooking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.temporal.ChronoUnit;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final PaymentRepository paymentRepository;

    public List<Booking> getMyBookings(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        List<Booking> bookings = bookingRepository.findByUserId(user.getId());
        bookings.forEach(this::checkAndUpdateStatus);
        return bookings;
    }

    private void checkAndUpdateStatus(Booking booking) {
        if (booking.getBookingStatus() == BookingStatus.CONFIRMED &&
            booking.getCheckOutDate().isBefore(java.time.LocalDate.now())) {
            booking.setBookingStatus(BookingStatus.COMPLETED);
            bookingRepository.save(booking);
        }
    }

    @Transactional
    public Booking createBooking(BookingRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
                
        Room room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new RuntimeException("Room not found"));

        if (!isRoomAvailable(room, request, null)) {
            throw new RuntimeException("Room is not available for selected dates");
        }

        long nights = ChronoUnit.DAYS.between(request.getCheckInDate(), request.getCheckOutDate());
        if (nights <= 0) throw new RuntimeException("Check-out date must be after check-in date");

        BigDecimal subtotal = room.getPricePerNight()
                .multiply(BigDecimal.valueOf(nights))
                .multiply(BigDecimal.valueOf(request.getNumberOfRooms()));
                
        BigDecimal tax = subtotal.multiply(BigDecimal.valueOf(0.10)); // 10% tax
        BigDecimal total = subtotal.add(tax);

        Booking booking = Booking.builder()
                .bookingReference("HB-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .user(user)
                .room(room)
                .checkInDate(request.getCheckInDate())
                .checkOutDate(request.getCheckOutDate())
                .numberOfGuests(request.getNumberOfGuests())
                .numberOfRooms(request.getNumberOfRooms())
                .numberOfNights((int) nights)
                .pricePerNight(room.getPricePerNight())
                .subtotal(subtotal)
                .taxAmount(tax)
                .totalAmount(total)
                .specialRequests(request.getSpecialRequests())
                .bookingStatus(BookingStatus.PENDING)
                .paymentStatus(PaymentStatus.PENDING)
                .build();

        return bookingRepository.save(booking);
    }

    @Transactional
    public Booking updateBooking(Long bookingId, BookingRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getUser().getId().equals(user.getId()) && user.getRole() != Role.ROLE_ADMIN) {
            throw new RuntimeException("Unauthorized to edit this booking");
        }
        if (booking.getBookingStatus() != BookingStatus.PENDING ||
                booking.getPaymentStatus() == PaymentStatus.PAID) {
            throw new RuntimeException("Only unpaid pending bookings can be edited");
        }
        if (request.getCheckInDate().isBefore(LocalDate.now())) {
            throw new RuntimeException("Check-in date cannot be before today");
        }
        long nights = ChronoUnit.DAYS.between(request.getCheckInDate(), request.getCheckOutDate());
        if (nights <= 0) {
            throw new RuntimeException("Check-out date must be after check-in date");
        }
        if (!isRoomAvailable(booking.getRoom(), request, bookingId)) {
            throw new RuntimeException("Room is not available for selected dates");
        }

        BigDecimal subtotal = booking.getRoom().getPricePerNight()
                .multiply(BigDecimal.valueOf(nights))
                .multiply(BigDecimal.valueOf(request.getNumberOfRooms()));
        BigDecimal tax = subtotal.multiply(BigDecimal.valueOf(0.10));

        booking.setCheckInDate(request.getCheckInDate());
        booking.setCheckOutDate(request.getCheckOutDate());
        booking.setNumberOfGuests(request.getNumberOfGuests());
        booking.setNumberOfRooms(request.getNumberOfRooms());
        booking.setNumberOfNights((int) nights);
        booking.setPricePerNight(booking.getRoom().getPricePerNight());
        booking.setSubtotal(subtotal);
        booking.setTaxAmount(tax);
        booking.setTotalAmount(subtotal.add(tax));
        booking.setSpecialRequests(request.getSpecialRequests());

        return bookingRepository.save(booking);
    }

    private boolean isRoomAvailable(Room room, BookingRequest request, Long excludedBookingId) {
        if (room.getStatus() != RoomStatus.AVAILABLE) return false;
        if (room.getBookings() == null) return true;
        return room.getBookings().stream()
                .filter(b -> b.getBookingStatus() != BookingStatus.CANCELLED &&
                        (excludedBookingId == null || !b.getId().equals(excludedBookingId)))
                .noneMatch(b -> 
                        (request.getCheckInDate().isBefore(b.getCheckOutDate()) && 
                         request.getCheckOutDate().isAfter(b.getCheckInDate()))
                );
    }

    @Transactional
    public Map<String, Object> confirmPayment(Long bookingId, PaymentMethod method, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
                
        if (!booking.getUser().getId().equals(user.getId()) && user.getRole() != Role.ROLE_ADMIN) {
            throw new RuntimeException("Unauthorized to pay for this booking");
        }
                
        if (booking.getPaymentStatus() == PaymentStatus.PAID) {
            throw new RuntimeException("Booking is already paid");
        }
                
        booking.setBookingStatus(BookingStatus.CONFIRMED);
        booking.setPaymentStatus(PaymentStatus.PAID);
        bookingRepository.save(booking);

        Payment payment = Payment.builder()
                .booking(booking)
                .transactionId("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .amount(booking.getTotalAmount())
                .paymentMethod(method)
                .paymentStatus(PaymentStatus.PAID)
                .paidAt(java.time.LocalDateTime.now())
                .build();
                
        paymentRepository.save(payment);

        return Map.of(
            "success", true,
            "message", "Payment confirmed and booking updated.",
            "booking", booking,
            "payment", Map.of(
                "transactionId", payment.getTransactionId(),
                "amount", payment.getAmount(),
                "paymentMethod", payment.getPaymentMethod(),
                "paymentStatus", payment.getPaymentStatus(),
                "paidAt", payment.getPaidAt()
            )
        );
    }

    public List<Booking> getAllBookings() {
        List<Booking> bookings = bookingRepository.findAll();
        bookings.forEach(this::checkAndUpdateStatus);
        return bookings;
    }

    @Transactional
    public Booking cancelBooking(Long bookingId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getUser().getId().equals(user.getId()) && user.getRole() != Role.ROLE_ADMIN) {
            throw new RuntimeException("Unauthorized to cancel this booking");
        }

        if (booking.getBookingStatus() == BookingStatus.COMPLETED) {
            throw new RuntimeException("Cannot cancel a completed booking");
        }

        if (booking.getBookingStatus() == BookingStatus.CANCELLED) {
            throw new RuntimeException("Booking is already cancelled");
        }

        booking.setBookingStatus(BookingStatus.CANCELLED);
        if (booking.getPaymentStatus() == PaymentStatus.PAID) {
            booking.setPaymentStatus(PaymentStatus.REFUNDED);
            paymentRepository.findByBookingId(bookingId).ifPresent(payment -> {
                payment.setPaymentStatus(PaymentStatus.REFUNDED);
                paymentRepository.save(payment);
            });
        } else {
            booking.setPaymentStatus(PaymentStatus.FAILED);
        }
        
        return bookingRepository.save(booking);
    }
}
