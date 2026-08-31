package com.hotelbooking.dto;

import com.hotelbooking.entity.RoomStatus;
import com.hotelbooking.entity.RoomType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RoomRequest {
    @NotBlank(message = "Room Number is required")
    private String roomNumber;

    @NotBlank(message = "Title is required")
    private String title;
    
    @NotBlank(message = "Description is required")
    private String description;
    
    @NotNull(message = "Room Type is required")
    private RoomType roomType;
    
    @NotNull(message = "Price is required")
    private BigDecimal pricePerNight;
    
    @NotNull(message = "Capacity is required")
    private Integer capacity;
    
    @NotBlank(message = "Bed Type is required")
    private String bedType;
    
    private Double roomSize;
    
    private Integer floor;
    
    @NotBlank(message = "Amenities are required")
    private String amenities;
    
    private RoomStatus status;
    
    private String imageUrl;
}
