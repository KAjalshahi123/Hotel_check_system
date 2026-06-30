package com.hotel.repository;

import com.hotel.model.OtpEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface OtpRepository extends JpaRepository<OtpEntity, Long> {
    Optional<OtpEntity> findTopByPhoneAndUsedFalseOrderByExpiresAtDesc(String phone);
    void deleteAllByPhone(String phone);
}
