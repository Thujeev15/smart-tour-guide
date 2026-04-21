package com.smarttour.service;

import com.smarttour.model.TourGuide;
import com.smarttour.repository.TourGuideRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TourGuideService {

    private final TourGuideRepository repo;

    public TourGuide create(TourGuide guide) {
        // Check for duplicate email
        if (guide.getEmail() != null && repo.existsByEmail(guide.getEmail())) {
            throw new IllegalArgumentException("A guide with this email already exists");
        }
        // Ensure defaults are set (Jackson deserialization doesn't use @Builder.Default)
        if (guide.getPassword() == null || guide.getPassword().isEmpty()) {
            guide.setPassword("guide123"); // default password
        }
        guide.setActive(true);  // Always ensure new guides are active
        guide.setCreatedAt(java.time.LocalDateTime.now());
        return repo.save(guide);
    }

    public List<TourGuide> getAll() {
        return repo.findByActiveTrue();
    }

    public List<TourGuide> getAvailable() {
        return repo.findByActiveTrueAndAvailableTrue();
    }

    public TourGuide getById(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Tour guide not found: " + id));
    }

    public List<TourGuide> searchBySpecialization(String spec) {
        return repo.findBySpecializationContainingIgnoreCase(spec);
    }

    public List<TourGuide> searchByLanguage(String lang) {
        return repo.findByLanguagesContainingIgnoreCase(lang);
    }

    public List<TourGuide> searchByLocation(String loc) {
        return repo.findByLocationContainingIgnoreCase(loc);
    }

    public TourGuide update(Long id, TourGuide dto) {
        TourGuide g = getById(id);
        g.setName(dto.getName());
        g.setEmail(dto.getEmail());
        g.setPhone(dto.getPhone());
        g.setSpecialization(dto.getSpecialization());
        g.setLanguages(dto.getLanguages());
        g.setLocation(dto.getLocation());
        g.setImageUrl(dto.getImageUrl());
        g.setAvailable(dto.isAvailable());
        if (dto.getPassword() != null && !dto.getPassword().isEmpty()) {
            g.setPassword(dto.getPassword());
        }
        return repo.save(g);
    }

    public TourGuide toggleAvailability(Long id) {
        TourGuide g = getById(id);
        g.setAvailable(!g.isAvailable());
        return repo.save(g);
    }

    public void deactivate(Long id) {
        TourGuide g = getById(id);
        g.setActive(false);
        repo.save(g);
    }

    public void hardDelete(Long id) {
        repo.deleteById(id);
    }

    public long countActive() {
        return repo.findByActiveTrue().size();
    }

    // ── Update guide rating ──
    public void updateRating(Long guideId, double avgRating, int totalReviews) {
        TourGuide guide = getById(guideId);
        guide.setRating(avgRating);
        guide.setTotalReviews(totalReviews);
        repo.save(guide);
    }

    // ── Authentication methods ──
    public TourGuide register(String name, String email, String password, String phone, String specialization, String languages, String location) {
        if (repo.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already registered");
        }
        TourGuide guide = TourGuide.builder()
                .name(name)
                .email(email)
                .password(password)
                .phone(phone)
                .specialization(specialization)
                .languages(languages)
                .location(location)
                .available(true)
                .active(true)
                .build();
        return repo.save(guide);
    }

    public java.util.Optional<TourGuide> login(String email, String password) {
        List<TourGuide> guides = repo.findByEmailOrderById(email);
        if (guides.isEmpty()) {
            return java.util.Optional.empty();
        }
        TourGuide g = guides.get(0); // Get first match
        if (g.getPassword() != null && g.getPassword().equals(password) && g.isActive()) {
            return java.util.Optional.of(g);
        }
        return java.util.Optional.empty();
    }

    public String getLoginError(String email, String password) {
        List<TourGuide> guides = repo.findByEmailOrderById(email);
        if (guides.isEmpty()) {
            return "No guide found with this email";
        }
        TourGuide g = guides.get(0);
        if (g.getPassword() == null || g.getPassword().isEmpty()) {
            return "Guide account has no password set";
        }
        if (!g.getPassword().equals(password)) {
            return "Invalid password";
        }
        if (!g.isActive()) {
            return "Guide account is deactivated";
        }
        return null; // No error, login should succeed
    }

    public void activateAllGuides() {
        List<TourGuide> all = repo.findAll();
        for (TourGuide g : all) {
            boolean needsSave = false;
            if (!g.isActive()) {
                g.setActive(true);
                needsSave = true;
            }
            // Also set default password if missing
            if (g.getPassword() == null || g.getPassword().isEmpty()) {
                g.setPassword("guide123");
                needsSave = true;
            }
            if (needsSave) {
                repo.save(g);
            }
        }
    }

    public java.util.Optional<TourGuide> findByEmail(String email) {
        List<TourGuide> guides = repo.findByEmailOrderById(email);
        return guides.isEmpty() ? java.util.Optional.empty() : java.util.Optional.of(guides.get(0));
    }
}
