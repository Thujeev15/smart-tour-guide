package com.smarttour.controller;

import com.smarttour.model.Booking;
import com.smarttour.model.TourGuide;
import com.smarttour.service.BookingService;
import com.smarttour.service.TourGuideService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/guide-auth")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class TourGuideAuthController {

    private final TourGuideService guideService;
    private final BookingService bookingService;
    private final com.smarttour.service.ReviewService reviewService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> body) {
        try {
            String name = body.get("name");
            String email = body.get("email");
            String password = body.get("password");
            String phone = body.getOrDefault("phone", "");
            String specialization = body.getOrDefault("specialization", "");
            String languages = body.getOrDefault("languages", "");
            String location = body.getOrDefault("location", "");

            if (name == null || email == null || password == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Name, email, and password are required"));
            }
            if (password.length() < 6) {
                return ResponseEntity.badRequest().body(Map.of("error", "Password must be at least 6 characters"));
            }

            TourGuide guide = guideService.register(name, email, password, phone, specialization, languages, location);
            return ResponseEntity.ok(Map.of(
                    "id", guide.getId(),
                    "name", guide.getName(),
                    "email", guide.getEmail(),
                    "phone", guide.getPhone() != null ? guide.getPhone() : "",
                    "specialization", guide.getSpecialization() != null ? guide.getSpecialization() : "",
                    "languages", guide.getLanguages() != null ? guide.getLanguages() : "",
                    "location", guide.getLocation() != null ? guide.getLocation() : "",
                    "message", "Registration successful"
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");

        if (email == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email and password are required"));
        }

        Optional<TourGuide> guide = guideService.login(email, password);
        if (guide.isPresent()) {
            TourGuide g = guide.get();
            Map<String, Object> response = new HashMap<>();
            response.put("id", g.getId());
            response.put("name", g.getName());
            response.put("email", g.getEmail());
            response.put("phone", g.getPhone() != null ? g.getPhone() : "");
            response.put("specialization", g.getSpecialization() != null ? g.getSpecialization() : "");
            response.put("languages", g.getLanguages() != null ? g.getLanguages() : "");
            response.put("location", g.getLocation() != null ? g.getLocation() : "");
            response.put("rating", g.getRating());
            response.put("totalReviews", g.getTotalReviews());
            response.put("available", g.isAvailable());
            response.put("imageUrl", g.getImageUrl() != null ? g.getImageUrl() : "");
            return ResponseEntity.ok(response);
        } else {
            String errorMsg = guideService.getLoginError(email, password);
            return ResponseEntity.status(401).body(Map.of("error", errorMsg != null ? errorMsg : "Invalid email or password"));
        }
    }

    // Endpoint to activate all guides (fix for existing data)
    @PostMapping("/activate-all")
    public ResponseEntity<?> activateAllGuides() {
        guideService.activateAllGuides();
        return ResponseEntity.ok(Map.of("message", "All guides activated"));
    }

    @GetMapping("/bookings/{guideId}")
    public ResponseEntity<?> getGuideBookings(@PathVariable Long guideId) {
        List<Booking> bookings = bookingService.getByGuideId(guideId);
        List<Map<String, Object>> result = bookings.stream().map(b -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", b.getId());
            m.put("customerName", b.getCustomerName());
            m.put("customerEmail", b.getCustomerEmail());
            m.put("customerPhone", b.getCustomerPhone() != null ? b.getCustomerPhone() : "");
            m.put("packageTitle", b.getTourPackage() != null ? b.getTourPackage().getTitle() : "Tour Package");
            m.put("startDate", b.getStartDate() != null ? b.getStartDate().toString() : "");
            m.put("endDate", b.getEndDate() != null ? b.getEndDate().toString() : "");
            m.put("numberOfGuests", b.getNumberOfGuests());
            m.put("totalAmount", b.getTotalAmount());
            m.put("status", b.getStatus().name());
            m.put("guideStatus", b.getGuideStatus() != null ? b.getGuideStatus().name() : "PENDING");
            m.put("createdAt", b.getCreatedAt() != null ? b.getCreatedAt().toString() : "");
            return m;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @PatchMapping("/bookings/{bookingId}/accept")
    public ResponseEntity<?> acceptBooking(@PathVariable Long bookingId) {
        try {
            Booking booking = bookingService.getById(bookingId);
            booking.setGuideStatus(Booking.GuideAcceptanceStatus.ACCEPTED);
            // Also confirm the booking so customer sees the update
            booking.setStatus(Booking.BookingStatus.CONFIRMED);
            bookingService.update(bookingId, booking);
            return ResponseEntity.ok(Map.of(
                "message", "Booking accepted and confirmed", 
                "guideStatus", "ACCEPTED",
                "status", "CONFIRMED"
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PatchMapping("/bookings/{bookingId}/reject")
    public ResponseEntity<?> rejectBooking(@PathVariable Long bookingId) {
        try {
            Booking booking = bookingService.getById(bookingId);
            booking.setGuideStatus(Booking.GuideAcceptanceStatus.REJECTED);
            booking.setTourGuide(null); // Remove guide from booking
            bookingService.update(bookingId, booking);
            return ResponseEntity.ok(Map.of("message", "Booking rejected", "guideStatus", "REJECTED"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/reviews/{guideId}")
    public ResponseEntity<?> getGuideReviews(@PathVariable Long guideId) {
        return ResponseEntity.ok(reviewService.getByGuideId(guideId));
    }

    @PutMapping("/profile/{guideId}")
    public ResponseEntity<?> updateProfile(@PathVariable Long guideId, @RequestBody Map<String, String> body) {
        try {
            TourGuide guide = guideService.getById(guideId);
            if (body.containsKey("name")) guide.setName(body.get("name"));
            if (body.containsKey("phone")) guide.setPhone(body.get("phone"));
            if (body.containsKey("specialization")) guide.setSpecialization(body.get("specialization"));
            if (body.containsKey("languages")) guide.setLanguages(body.get("languages"));
            if (body.containsKey("location")) guide.setLocation(body.get("location"));
            if (body.containsKey("imageUrl")) guide.setImageUrl(body.get("imageUrl"));
            
            TourGuide updated = guideService.update(guideId, guide);
            return ResponseEntity.ok(Map.of(
                    "id", updated.getId(),
                    "name", updated.getName(),
                    "email", updated.getEmail(),
                    "phone", updated.getPhone() != null ? updated.getPhone() : "",
                    "specialization", updated.getSpecialization() != null ? updated.getSpecialization() : "",
                    "languages", updated.getLanguages() != null ? updated.getLanguages() : "",
                    "location", updated.getLocation() != null ? updated.getLocation() : "",
                    "message", "Profile updated"
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PatchMapping("/availability/{guideId}")
    public ResponseEntity<?> toggleAvailability(@PathVariable Long guideId) {
        try {
            TourGuide guide = guideService.toggleAvailability(guideId);
            return ResponseEntity.ok(Map.of(
                    "available", guide.isAvailable(),
                    "message", guide.isAvailable() ? "You are now available" : "You are now unavailable"
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
