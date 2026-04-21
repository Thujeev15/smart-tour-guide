package com.smarttour.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "tour_guides")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class TourGuide {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String name;

    @Email
    private String email;

    private String password;

    private String phone;

    private String specialization; // Wildlife, History, Adventure, Luxury

    private String languages; // comma-separated

    private String location; // primary operating area

    @Builder.Default
    private double rating = 0.0;

    @Builder.Default
    private int totalReviews = 0;

    @Builder.Default
    private boolean available = true;

    @Builder.Default
    private boolean active = true;

    private String imageUrl;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime updatedAt;

    @PreUpdate
    void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
