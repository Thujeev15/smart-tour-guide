package com.smarttour.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "payments")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "booking_id", nullable = false)
    private Booking booking;

    @DecimalMin("0.0")
    private double amount;

    @NotBlank
    private String method; // CARD, BANK_TRANSFER, CASH

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private PaymentStatus status = PaymentStatus.PENDING;

    private String transactionRef;

    @Builder.Default
    private LocalDateTime paidAt = LocalDateTime.now();

    private LocalDateTime refundedAt;

    @PreUpdate
    void onUpdate() {
        if (this.status == PaymentStatus.REFUNDED && this.refundedAt == null) {
            this.refundedAt = LocalDateTime.now();
        }
    }

    public enum PaymentStatus {
        PENDING, COMPLETED, FAILED, REFUNDED
    }
}
