package com.hotelbooking.service;

import com.hotelbooking.dto.ReviewRequest;
import com.hotelbooking.entity.Booking;
import com.hotelbooking.entity.BookingStatus;
import com.hotelbooking.entity.Review;
import com.hotelbooking.entity.Room;
import com.hotelbooking.entity.User;
import com.hotelbooking.repository.ReviewRepository;
import com.hotelbooking.repository.RoomRepository;
import com.hotelbooking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final RoomRepository roomRepository;
    public List<Review> getReviewsByRoom(Long roomId) {
        return reviewRepository.findByRoomId(roomId);
    }

    @Transactional
    public Review addReview(String email, Long roomId, ReviewRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
                
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found"));

        // Verify the user has a COMPLETED booking for this room
        Booking validBooking = user.getBookings().stream()
                .filter(b -> b.getRoom().getId().equals(roomId) && b.getBookingStatus() == BookingStatus.COMPLETED)
                .findFirst()
                .orElseThrow(() -> new RuntimeException("You can only review rooms you have successfully stayed in."));

        Review review = Review.builder()
                .user(user)
                .room(room)
                .booking(validBooking)
                .rating(request.getRating())
                .comment(request.getComment())
                .build();

        return reviewRepository.save(review);
    }
}
