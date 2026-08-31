package com.hotelbooking.controller;

import com.hotelbooking.dto.ReviewRequest;
import com.hotelbooking.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor

public class ReviewController {

    private final ReviewService reviewService;

    @GetMapping("/rooms/{roomId}/reviews")
    public ResponseEntity<?> getReviews(@PathVariable Long roomId) {
        return ResponseEntity.ok(reviewService.getReviewsByRoom(roomId));
    }

    @PostMapping("/rooms/{roomId}/reviews")
    public ResponseEntity<?> addReview(
            @PathVariable Long roomId,
            @Valid @RequestBody ReviewRequest request,
            Authentication authentication) {
        try {
            var review = reviewService.addReview(authentication.getName(), roomId, request);
            return ResponseEntity.ok(review);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
