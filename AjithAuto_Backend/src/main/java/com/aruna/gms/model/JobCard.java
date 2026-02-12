package com.aruna.gms.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "job_cards")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class JobCard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String jobNumber; // e.g., JOB-2024-0001

    @Enumerated(EnumType.STRING)
    private RepairType repairType; // NORMAL or ACCIDENT

    @Enumerated(EnumType.STRING)
    private JobStatus status;

    @ManyToOne
    @JoinColumn(name = "customer_id")
    private Customer customer;

    @ManyToOne
    @JoinColumn(name = "vehicle_id")
    private Vehicle vehicle;

    // Financials
    private BigDecimal advancePayment = BigDecimal.ZERO;
    private BigDecimal totalAmount = BigDecimal.ZERO;
    @JsonProperty("isTaxEnabled")
    private Boolean isTaxEnabled = false; // The 18% Tax Toggle

    // Accident Specific Fields
    private String insuranceCompany;
    @JsonProperty("isEstimateApproved")
    private Boolean isEstimateApproved = false;
    @JsonProperty("isPrivilegeReleaseCollected")
    private Boolean isPrivilegeReleaseCollected = false;

    private LocalDateTime createdAt = LocalDateTime.now();

    @JsonProperty("balance")
    public BigDecimal getBalance() {
        if (totalAmount == null) return BigDecimal.ZERO;
        BigDecimal advance = (advancePayment != null) ? advancePayment : BigDecimal.ZERO;
        return totalAmount.subtract(advance);
    }

    public enum RepairType {
        NORMAL, ACCIDENT
    }

    public enum JobStatus {
        OPEN, ESTIMATED, APPROVED, IN_PROGRESS, COMPLETED, DELIVERED
    }
}