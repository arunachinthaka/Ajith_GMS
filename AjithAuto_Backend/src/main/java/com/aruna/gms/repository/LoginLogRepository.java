package com.aruna.gms.repository;

import com.aruna.gms.model.LoginLog;
import com.aruna.gms.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface LoginLogRepository extends JpaRepository<LoginLog, Long> {

    // 1. Find all login history for a specific user (Paginated for the UI)
    Page<LoginLog> findByUserOrderByLoginTimeDesc(User user, Pageable pageable);

    // 2. Find logins within a specific time range (Useful for "Who worked today?")
    List<LoginLog> findByLoginTimeBetween(LocalDateTime start, LocalDateTime end);

    // 3. Find the very last login record for a user
    LoginLog findFirstByUserOrderByLoginTimeDesc(User user);

    // 4. Count logins for a user (To see most active staff)
    long countByUser(User user);
}