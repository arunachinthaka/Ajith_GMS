package com.aruna.gms.repository;

import com.aruna.gms.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;


public interface UserRepository extends JpaRepository<User,Long> {
    boolean existsByUsername(String username);


    // This MUST return Optional<User> for .map() to work
    Optional<User> findByUsername(String username);
}
