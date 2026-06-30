package com.hotel.util;

import org.springframework.stereotype.Component;
import java.util.Random;

@Component
public class OtpUtil {

    private static final Random RANDOM = new Random();

    /**
     * Generates a 6-digit OTP
     */
    public String generateOtp() {
        int otp = 100000 + RANDOM.nextInt(900000);
        return String.valueOf(otp);
    }

    /**
     * Generates unique Booking ID like HTL-2024-A3K9
     */
    public String generateBookingId() {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 6; i++) {
            sb.append(chars.charAt(RANDOM.nextInt(chars.length())));
        }
        int year = java.time.Year.now().getValue();
        return "HTL-" + year + "-" + sb;
    }
}
