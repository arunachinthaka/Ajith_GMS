package com.aruna.gms.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Data
public class PurchaseBill {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String billNumber;
    private LocalDateTime purchaseDate;

    // NEW FIELD
    private LocalDate dueDate;

    @ManyToOne
    @JoinColumn(name = "supplier_id")
    private Supplier supplier;

    private BigDecimal totalAmount;
    private BigDecimal paidAmount;

    @Enumerated(EnumType.STRING)
    private PaymentStatus paymentStatus;

    @JsonProperty("balanceAmount")
    public BigDecimal getBalanceAmount() {
        return totalAmount.subtract(paidAmount != null ? paidAmount : BigDecimal.ZERO);
    }

    // NEW LOGIC: Sent to frontend automatically
    @JsonProperty("isOverdue")
    public boolean isOverdue() {
        if (paymentStatus == PaymentStatus.PAID || dueDate == null) return false;
        return LocalDate.now().isAfter(dueDate);
    }

    public enum PaymentStatus { PAID, PARTIAL, CREDIT }
}