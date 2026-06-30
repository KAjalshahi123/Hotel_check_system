package com.hotel.repository;

import com.hotel.model.Guest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface GuestRepository extends JpaRepository<Guest, Long> {
    Optional<Guest> findByBookingId(String bookingId);
    Optional<Guest> findByPhone(String phone);
    boolean existsByPhone(String phone);
    boolean existsByBookingId(String bookingId);
}
