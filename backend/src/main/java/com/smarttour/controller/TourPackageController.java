package com.smarttour.controller;

import com.smarttour.model.TourPackage;
import com.smarttour.service.TourPackageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/packages")
@RequiredArgsConstructor
public class TourPackageController {

    private final TourPackageService service;

    @PostMapping
    public ResponseEntity<TourPackage> create(@Valid @RequestBody TourPackage pkg) {
        return ResponseEntity.ok(service.create(pkg));
    }

    @GetMapping
    public ResponseEntity<List<TourPackage>> getAll() {
        return ResponseEntity.ok(service.getActive());
    }

    @GetMapping("/all")
    public ResponseEntity<List<TourPackage>> getAllIncludingInactive() {
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TourPackage> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @GetMapping("/search")
    public ResponseEntity<List<TourPackage>> search(
            @RequestParam(required = false) String destination,
            @RequestParam(required = false) Double maxBudget,
            @RequestParam(required = false) Integer maxDays) {
        if (destination != null) return ResponseEntity.ok(service.searchByDestination(destination));
        if (maxBudget != null) return ResponseEntity.ok(service.filterByBudget(maxBudget));
        if (maxDays != null) return ResponseEntity.ok(service.filterByDuration(maxDays));
        return ResponseEntity.ok(service.getActive());
    }

    @PutMapping("/{id}")
    public ResponseEntity<TourPackage> update(@PathVariable Long id, @Valid @RequestBody TourPackage pkg) {
        return ResponseEntity.ok(service.update(id, pkg));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
