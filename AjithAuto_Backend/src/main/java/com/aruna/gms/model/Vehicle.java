package com.aruna.gms.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "vehicles", uniqueConstraints = {
        // This allows the same plate to exist multiple times,
        // but prevents the exact same customer having the exact same plate twice
        @UniqueConstraint(columnNames = {"registrationNumber", "customer_id"})
})
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Vehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // REMOVE unique = true here
    @Column(nullable = false)
    private String registrationNumber;

    private String brand;
    private String model;

    @Column(name = "engine_number")
    private String engineNumber;

    @Column(name = "chassis_number")
    private String chassisNumber;

    // Pro-choice: Using TEXT for unlimited notes
    @Column(columnDefinition = "TEXT")
    private String note;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @Column(nullable = false, columnDefinition = "TINYINT(1) DEFAULT 1")
    private Boolean isActive = true; // Default to true
}