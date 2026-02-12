package com.aruna.gms.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "job_items")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class JobItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String description; // e.g., "Engine Oil" or "Bumper Alignment"

    @Enumerated(EnumType.STRING)
    private ItemType itemType; // PART or LABOR

    private Integer quantity;
    private BigDecimal unitPrice;
    private BigDecimal totalPrice;

    @ManyToOne
    @JoinColumn(name = "job_card_id")
    @JsonIgnore
    private JobCard jobCard;

    public enum ItemType {
        PART, LABOR
    }
}