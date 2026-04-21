package com.smarttour.controller;

import com.smarttour.model.TourGuide;
import com.smarttour.service.TourGuideService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/guides")
@RequiredArgsConstructor
public class TourGuideController {

    private final TourGuideService service;

    @PostMapping
    public ResponseEntity<TourGuide> create(@Valid @RequestBody TourGuide guide) {
        return ResponseEntity.ok(service.create(guide));
    }

    @GetMapping
    public ResponseEntity<List<TourGuide>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/available")
    public ResponseEntity<List<TourGuide>> getAvailable() {
        return ResponseEntity.ok(service.getAvailable());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TourGuide> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @GetMapping("/search")
    public ResponseEntity<List<TourGuide>> search(
            @RequestParam(required = false) String specialization,
            @RequestParam(required = false) String language,
            @RequestParam(required = false) String location) {
        if (specialization != null) return ResponseEntity.ok(service.searchBySpecialization(specialization));
        if (language != null) return ResponseEntity.ok(service.searchByLanguage(language));
        if (location != null) return ResponseEntity.ok(service.searchByLocation(location));
        return ResponseEntity.ok(service.getAvailable());
    }

    @PutMapping("/{id}")
    public ResponseEntity<TourGuide> update(@PathVariable Long id, @Valid @RequestBody TourGuide guide) {
        return ResponseEntity.ok(service.update(id, guide));
    }

    @PatchMapping("/{id}/toggle-availability")
    public ResponseEntity<TourGuide> toggleAvailability(@PathVariable Long id) {
        return ResponseEntity.ok(service.toggleAvailability(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deactivate(@PathVariable Long id) {
        service.deactivate(id);
        return ResponseEntity.noContent().build();
    }
}
