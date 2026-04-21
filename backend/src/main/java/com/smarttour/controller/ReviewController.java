package com.smarttour.controller;

import com.smarttour.model.Review;
import com.smarttour.model.TourGuide;
import com.smarttour.model.TourPackage;
import com.smarttour.service.ReviewService;
import com.smarttour.service.TourGuideService;
import com.smarttour.service.TourPackageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ReviewController {

    private final ReviewService reviewService;
    private final TourPackageService packageService;
    private final TourGuideService guideService;

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Map<String, Object> body) {
        try {
            Review review = Review.builder()
                .customerName((String) body.get("customerName"))
                .customerEmail((String) body.get("customerEmail"))
                .customerPhoto((String) body.get("customerPhoto"))
                .rating(Integer.parseInt(body.get("rating").toString()))
                .comment((String) body.get("comment"))
                .approved(true)
                .build();

            // Link to package if provided
            if (body.get("packageId") != null) {
                Long packageId = Long.parseLong(body.get("packageId").toString());
                TourPackage pkg = packageService.getById(packageId);
                review.setTourPackage(pkg);
            }

            // Link to guide if provided
            if (body.get("guideId") != null) {
                Long guideId = Long.parseLong(body.get("guideId").toString());
                TourGuide guide = guideService.getById(guideId);
                review.setTourGuide(guide);
            }

            Review saved = reviewService.create(review);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<List<Review>> getAll() {
        return ResponseEntity.ok(reviewService.getAll());
    }

    @GetMapping("/approved")
    public ResponseEntity<List<Review>> getApproved() {
        return ResponseEntity.ok(reviewService.getApproved());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(reviewService.getById(id));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/email/{email}")
    public ResponseEntity<List<Review>> getByEmail(@PathVariable String email) {
        return ResponseEntity.ok(reviewService.getByCustomerEmail(email));
    }

    @GetMapping("/package/{packageId}")
    public ResponseEntity<List<Review>> getByPackage(@PathVariable Long packageId) {
        return ResponseEntity.ok(reviewService.getByPackageId(packageId));
    }

    @GetMapping("/guide/{guideId}")
    public ResponseEntity<List<Review>> getByGuide(@PathVariable Long guideId) {
        return ResponseEntity.ok(reviewService.getByGuideId(guideId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        try {
            reviewService.delete(id);
            return ResponseEntity.ok(Map.of("message", "Review deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<?> approve(@PathVariable Long id) {
        try {
            Review review = reviewService.getById(id);
            review.setApproved(true);
            reviewService.update(id, review);
            return ResponseEntity.ok(Map.of("message", "Review approved"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<?> reject(@PathVariable Long id) {
        try {
            Review review = reviewService.getById(id);
            review.setApproved(false);
            reviewService.update(id, review);
            return ResponseEntity.ok(Map.of("message", "Review rejected"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/count")
    public ResponseEntity<?> count() {
        return ResponseEntity.ok(Map.of("count", reviewService.count()));
    }

    @PostMapping("/{id}/reply")
    public ResponseEntity<?> addAdminReply(@PathVariable Long id, @RequestBody Map<String, String> body) {
        try {
            String message = body.get("message");
            String adminName = body.get("adminName");

            if (message == null || message.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Reply message is required"));
            }

            Review review = reviewService.getById(id);
            reviewService.addAdminReply(review, message, adminName);

            return ResponseEntity.ok(Map.of("message", "Admin reply added successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
