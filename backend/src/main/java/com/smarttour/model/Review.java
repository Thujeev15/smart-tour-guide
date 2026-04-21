package com.smarttour.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "reviews")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String customerName;

    @Email
    private String customerEmail;

    private String customerPhoto;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "package_id")
    private TourPackage tourPackage;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "guide_id")
    private TourGuide tourGuide;

    @Min(1) @Max(5)
    private int rating;

    @NotBlank
    @Column(length = 1000)
    private String comment;

    // Admin Reply Fields
    @Column(length = 1000)
    private String adminReplyMessage;

    private String adminName;

    private LocalDateTime adminReplyDate;

    @Builder.Default
    private boolean approved = true;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    // Helper method to get admin reply as object
    @Transient
    public AdminReply getAdminReply() {
        if (adminReplyMessage != null && !adminReplyMessage.trim().isEmpty()) {
            return AdminReply.builder()
                    .message(adminReplyMessage)
                    .adminName(adminName)
                    .createdAt(adminReplyDate)
                    .build();
        }
        return null;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class AdminReply {
        private String message;
        private String adminName;
        private LocalDateTime createdAt;
    }
}
