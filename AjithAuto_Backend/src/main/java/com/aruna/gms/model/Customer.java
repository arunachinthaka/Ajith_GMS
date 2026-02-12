package com.aruna.gms.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.*;



@Entity
@Table(name = "customers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class Customer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @JsonProperty("address")
    private String address;

    @Column(nullable = false, unique = true)
    private String primaryPhone;

    @JsonProperty("secondaryPhone")
    private String secondaryPhone;

    private String email;

    @Column(columnDefinition = "TEXT")
    private String note;

    @Enumerated(EnumType.STRING)
    private CustomerType customerType; // INDIVIDUAL or CORPORATE

    // For Corporate Clients
    private String vatNumber;
    private String fleetManagerName;


    // Soft delete to preserve repair history
    @Column(name = "is_active", nullable = false, columnDefinition = "TINYINT(1) DEFAULT 1")
    @JsonProperty("isActive")
    private Boolean isActive = true;

    public enum CustomerType {
        INDIVIDUAL, CORPORATE
    }
}
