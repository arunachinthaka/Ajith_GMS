package com.aruna.gms.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Entity
@Data
public class Supplier {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private String contactNumber;
    private String address;

    @OneToMany(mappedBy = "supplier", cascade = CascadeType.ALL)
    @JsonIgnore // Prevent infinite loops in JSON
    private List<PurchaseBill> bills;

    @JsonProperty("totalDebt")
    public BigDecimal calculateDebt() {
        if (bills == null) return BigDecimal.ZERO;
        return bills.stream()
                .map(bill -> bill.getTotalAmount().subtract(bill.getPaidAmount()))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}