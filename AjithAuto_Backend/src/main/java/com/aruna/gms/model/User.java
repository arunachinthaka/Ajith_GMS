package com.aruna.gms.model;

import jakarta.persistence.*;
import lombok.*;

@Data
@Entity
@Table(name = "users")
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    @Column(unique = true, nullable = false)
    private String username;

    @Column(nullable = false)
    private String password;

    @Column(unique = true)
    private String email;

    private String fullName;

    private String telephone;

    private boolean isActive = true;



    // We use a String or Enum for the role to match your frontend logic
    // ADMIN, MECHANIC, RECEPTIONIST
    @Column(nullable = false)
    private String role;

    // Metadata for tracking
    private java.time.LocalDateTime createdAt;

    private java.time.LocalDateTime LastLogin;

    @PrePersist
    protected void onCreate() {
        createdAt = java.time.LocalDateTime.now();
    }
}
