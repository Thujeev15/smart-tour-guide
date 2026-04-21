package com.smarttour.controller;

import com.smarttour.model.Complaint;
import com.smarttour.model.Complaint.ComplaintStatus;
import com.smarttour.model.Complaint.ComplaintType;
import com.smarttour.service.ComplaintService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/complaints")
@RequiredArgsConstructor
public class ComplaintController {

    private final ComplaintService service;

    @PostMapping
    public ResponseEntity<Complaint> submit(@Valid @RequestBody Complaint complaint) {
        return ResponseEntity.ok(service.submit(complaint));
    }

    @GetMapping
    public ResponseEntity<List<Complaint>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Complaint> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<Complaint>> getByStatus(@PathVariable ComplaintStatus status) {
        return ResponseEntity.ok(service.getByStatus(status));
    }

    @GetMapping("/type/{type}")
    public ResponseEntity<List<Complaint>> getByType(@PathVariable ComplaintType type) {
        return ResponseEntity.ok(service.getByType(type));
    }

    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<List<Complaint>> getByBooking(@PathVariable Long bookingId) {
        return ResponseEntity.ok(service.getByBooking(bookingId));
    }
    
    @GetMapping("/customer/{email}")
    public ResponseEntity<List<Complaint>> getByCustomerEmail(@PathVariable String email) {
        return ResponseEntity.ok(service.getByCustomerEmail(email));
    }
    
    @GetMapping("/guide/{guideId}")
    public ResponseEntity<List<Complaint>> getByGuide(@PathVariable Long guideId) {
        return ResponseEntity.ok(service.getByTourGuide(guideId));
    }

    @PatchMapping("/{id}/respond")
    public ResponseEntity<Complaint> respond(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(service.respond(id, body.get("response")));
    }

    @PatchMapping("/{id}/resolve")
    public ResponseEntity<Complaint> resolve(@PathVariable Long id) {
        return ResponseEntity.ok(service.resolve(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Complaint> remove(@PathVariable Long id) {
        return ResponseEntity.ok(service.remove(id));
    }

    @GetMapping("/average-rating")
    public ResponseEntity<Map<String, Object>> averageRating() {
        return ResponseEntity.ok(Map.of("averageRating", service.averageRating() != null ? service.averageRating() : 0));
    }
}
