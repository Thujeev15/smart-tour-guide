package com.smarttour.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "complaints")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Complaint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String customerName;

    @Email
    private String customerEmail;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "booking_id")
    private Booking booking;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "tour_guide_id")
    private TourGuide tourGuide;

    @NotBlank
    @Column(columnDefinition = "TEXT")
    private String message;

    @Min(1) @Max(5)
    private int rating; // 1-5 star feedback

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private ComplaintType type = ComplaintType.FEEDBACK;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private ComplaintStatus status = ComplaintStatus.OPEN;

    @Column(columnDefinition = "TEXT")
    private String adminResponse;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime respondedAt;

    public enum ComplaintType {
        FEEDBACK, COMPLAINT
    }

    public enum ComplaintStatus {
        OPEN, RESPONDED, RESOLVED, REMOVED
    }
}
