package com.hotel.dto;

import com.hotel.model.Guest;
import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GuestResponse {
    private String bookingId;
    private String name;
    private String phone;
    private String email;
    private String address;
    private LocalDateTime checkInTime;
    private String status;

    public static GuestResponse from(Guest guest) {
        return GuestResponse.builder()
                .bookingId(guest.getBookingId())
                .name(guest.getName())
                .phone(guest.getPhone())
                .email(guest.getEmail())
                .address(guest.getAddress())
                .checkInTime(guest.getCheckInTime())
                .status(guest.getStatus().name())
                .build();
    }
}
