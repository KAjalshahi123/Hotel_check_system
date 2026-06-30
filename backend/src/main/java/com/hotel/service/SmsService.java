package com.hotel.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

/**
 * SMS Service - Simulated for local development.
 * In production, replace with Twilio / MSG91 / Fast2SMS integration.
 *
 * For real SMS with MSG91 (popular in India):
 * POST https://api.msg91.com/api/v5/otp
 * with authkey, mobile, otp params
 */
@Service
public class SmsService {

    private static final Logger log = LoggerFactory.getLogger(SmsService.class);

    public void sendOtp(String phone, String otp, String bookingId) {
        // ============================================================
        // SIMULATED SMS — OTP will appear in Spring Boot console log
        // Replace this method body with real SMS API call for production
        // ============================================================
        log.info("╔══════════════════════════════════════════════╗");
        log.info("║           HOTEL OTP NOTIFICATION             ║");
        log.info("╠══════════════════════════════════════════════╣");
        log.info("║  To: +91{}                         ║", phone);
        log.info("║  Your Booking ID: {}                ║", bookingId);
        log.info("║  OTP: {}                                  ║", otp);
        log.info("║  Valid for 5 minutes                         ║");
        log.info("╚══════════════════════════════════════════════╝");

        /*
         * === UNCOMMENT FOR MSG91 INTEGRATION ===
         *
         * String url = "https://api.msg91.com/api/v5/otp";
         * HttpClient client = HttpClient.newHttpClient();
         * String body = "{ \"mobile\": \"" + phone + "\", \"otp\": \"" + otp + "\", \"authkey\": \"YOUR_KEY\" }";
         * HttpRequest request = HttpRequest.newBuilder()
         *     .uri(URI.create(url))
         *     .header("Content-Type", "application/json")
         *     .POST(HttpRequest.BodyPublishers.ofString(body))
         *     .build();
         * client.send(request, HttpResponse.BodyHandlers.ofString());
         */
    }

    public void sendBookingConfirmation(String phone, String name, String bookingId) {
        log.info("📨 SMS to +91{}: Dear {}, your hotel check-in is confirmed! Booking ID: {}. Safe stay!", phone, name, bookingId);
    }
}
