package com.hotel.service;

import com.hotel.dto.*;
import com.hotel.model.*;
import com.hotel.repository.*;
import com.hotel.util.OtpUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class HotelService {

    private final GuestRepository guestRepository;
    private final OtpRepository otpRepository;
    private final OtpUtil otpUtil;
    private final SmsService smsService;

    @Value("${app.otp.expiry-minutes:5}")
    private int otpExpiryMinutes;

    // =============================================
    // STEP 1: Check-In — Save guest, send OTP
    // =============================================
    @Transactional
    public ApiResponse<String> checkIn(CheckInRequest request) {
        // Check if phone already has an active booking
        if (guestRepository.existsByPhone(request.getPhone())) {
            Guest existing = guestRepository.findByPhone(request.getPhone()).get();
            if (existing.getStatus() == Guest.BookingStatus.ACTIVE ||
                existing.getStatus() == Guest.BookingStatus.PENDING_OTP) {
                return ApiResponse.error("Phone number already has an active booking. Please check-out first.");
            }
        }

        // Generate unique booking ID
        String bookingId;
        do {
            bookingId = otpUtil.generateBookingId();
        } while (guestRepository.existsByBookingId(bookingId));

        // Save guest with PENDING_OTP status
        Guest guest = Guest.builder()
                .bookingId(bookingId)
                .name(request.getName())
                .phone(request.getPhone())
                .email(request.getEmail())
                .address(request.getAddress())
                .checkInTime(LocalDateTime.now())
                .status(Guest.BookingStatus.PENDING_OTP)
                .build();
        guestRepository.save(guest);

        // Generate and save OTP
        String otp = otpUtil.generateOtp();
        OtpEntity otpEntity = OtpEntity.builder()
                .phone(request.getPhone())
                .otp(otp)
                .expiresAt(LocalDateTime.now().plusMinutes(otpExpiryMinutes))
                .used(false)
                .build();
        otpRepository.save(otpEntity);

        // Send OTP via SMS (simulated in console)
        smsService.sendOtp(request.getPhone(), otp, bookingId);

        return ApiResponse.success(
            "OTP sent to your mobile number. Please verify to confirm booking.",
            bookingId
        );
    }

    // =============================================
    // STEP 2: Verify OTP — Activate booking
    // =============================================
    @Transactional
    public ApiResponse<GuestResponse> verifyOtp(OtpVerifyRequest request) {
        // Find latest valid OTP
        OtpEntity otpEntity = otpRepository
                .findTopByPhoneAndUsedFalseOrderByExpiresAtDesc(request.getPhone())
                .orElseThrow(() -> new RuntimeException("No active OTP found. Please request a new OTP."));

        // Check expiry
        if (LocalDateTime.now().isAfter(otpEntity.getExpiresAt())) {
            return ApiResponse.error("OTP has expired. Please check-in again to get a new OTP.");
        }

        // Check OTP match
        if (!otpEntity.getOtp().equals(request.getOtp())) {
            return ApiResponse.error("Invalid OTP. Please try again.");
        }

        // Mark OTP as used
        otpEntity.setUsed(true);
        otpRepository.save(otpEntity);

        // Activate guest booking
        Guest guest = guestRepository.findByPhone(request.getPhone())
                .orElseThrow(() -> new RuntimeException("Booking not found."));
        guest.setStatus(Guest.BookingStatus.ACTIVE);
        guestRepository.save(guest);

        // Send confirmation SMS
        smsService.sendBookingConfirmation(guest.getPhone(), guest.getName(), guest.getBookingId());

        return ApiResponse.success("Check-in successful! Welcome to our hotel.", GuestResponse.from(guest));
    }

    // =============================================
    // Get Booking Details by Booking ID
    // =============================================
    public ApiResponse<GuestResponse> getBookingDetails(String bookingId) {
        Guest guest = guestRepository.findByBookingId(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found."));

        if (guest.getStatus() == Guest.BookingStatus.CHECKED_OUT) {
            return ApiResponse.error("This booking has already been checked out. Data is no longer available.");
        }

        return ApiResponse.success("Booking details retrieved.", GuestResponse.from(guest));
    }

    // =============================================
    // Get Booking by Phone (for lookup)
    // =============================================
    public ApiResponse<GuestResponse> getBookingByPhone(String phone) {
        Guest guest = guestRepository.findByPhone(phone)
                .orElseThrow(() -> new RuntimeException("No booking found for this phone number."));

        if (guest.getStatus() == Guest.BookingStatus.CHECKED_OUT) {
            return ApiResponse.error("This booking has already been checked out.");
        }

        return ApiResponse.success("Booking details retrieved.", GuestResponse.from(guest));
    }

    // =============================================
    // STEP 3: Check-Out — Delete all guest data
    // =============================================
    @Transactional
    public ApiResponse<String> checkOut(String bookingId) {
        Guest guest = guestRepository.findByBookingId(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found."));

        if (guest.getStatus() != Guest.BookingStatus.ACTIVE) {
            return ApiResponse.error("Cannot check-out. Booking is not active.");
        }

        String phone = guest.getPhone();
        String guestName = guest.getName();

        // Delete all OTPs for this phone
        otpRepository.deleteAllByPhone(phone);

        // Permanently delete guest record
        guestRepository.delete(guest);

        return ApiResponse.success(
            "Thank you " + guestName + "! Check-out successful. Your data has been securely removed. Have a safe journey! 👋",
            bookingId
        );
    }

    // =============================================
    // Resend OTP
    // =============================================
    @Transactional
    public ApiResponse<String> resendOtp(String phone) {
        Guest guest = guestRepository.findByPhone(phone)
                .orElseThrow(() -> new RuntimeException("No booking found for this phone."));

        if (guest.getStatus() == Guest.BookingStatus.ACTIVE) {
            return ApiResponse.error("Booking is already verified.");
        }

        // Invalidate old OTPs
        otpRepository.deleteAllByPhone(phone);

        // Generate new OTP
        String otp = otpUtil.generateOtp();
        OtpEntity otpEntity = OtpEntity.builder()
                .phone(phone)
                .otp(otp)
                .expiresAt(LocalDateTime.now().plusMinutes(otpExpiryMinutes))
                .used(false)
                .build();
        otpRepository.save(otpEntity);

        smsService.sendOtp(phone, otp, guest.getBookingId());

        return ApiResponse.success("OTP resent successfully.", null);
    }
}
