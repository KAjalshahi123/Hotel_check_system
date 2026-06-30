package com.hotel.controller;

import com.hotel.dto.*;
import com.hotel.service.HotelService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/hotel")
@RequiredArgsConstructor
public class HotelController {

    private final HotelService hotelService;

    // ─── CHECK-IN ───────────────────────────────────────
    @PostMapping("/checkin")
    public ResponseEntity<ApiResponse<String>> checkIn(@Valid @RequestBody CheckInRequest request) {
        ApiResponse<String> response = hotelService.checkIn(request);
        return ResponseEntity.ok(response);
    }

    // ─── VERIFY OTP ─────────────────────────────────────
    @PostMapping("/verify-otp")
    public ResponseEntity<ApiResponse<GuestResponse>> verifyOtp(@Valid @RequestBody OtpVerifyRequest request) {
        ApiResponse<GuestResponse> response = hotelService.verifyOtp(request);
        HttpStatus status = response.isSuccess() ? HttpStatus.OK : HttpStatus.BAD_REQUEST;
        return ResponseEntity.status(status).body(response);
    }

    // ─── GET BOOKING BY ID ──────────────────────────────
    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<ApiResponse<GuestResponse>> getBooking(@PathVariable String bookingId) {
        ApiResponse<GuestResponse> response = hotelService.getBookingDetails(bookingId);
        return ResponseEntity.ok(response);
    }

    // ─── GET BOOKING BY PHONE ───────────────────────────
    @GetMapping("/booking/phone/{phone}")
    public ResponseEntity<ApiResponse<GuestResponse>> getBookingByPhone(@PathVariable String phone) {
        ApiResponse<GuestResponse> response = hotelService.getBookingByPhone(phone);
        return ResponseEntity.ok(response);
    }

    // ─── CHECKOUT ───────────────────────────────────────
    @DeleteMapping("/checkout/{bookingId}")
    public ResponseEntity<ApiResponse<String>> checkOut(@PathVariable String bookingId) {
        ApiResponse<String> response = hotelService.checkOut(bookingId);
        return ResponseEntity.ok(response);
    }

    // ─── RESEND OTP ─────────────────────────────────────
    @PostMapping("/resend-otp/{phone}")
    public ResponseEntity<ApiResponse<String>> resendOtp(@PathVariable String phone) {
        ApiResponse<String> response = hotelService.resendOtp(phone);
        return ResponseEntity.ok(response);
    }

    // ─── HEALTH CHECK ───────────────────────────────────
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Hotel Management API is running! 🏨");
    }
}
