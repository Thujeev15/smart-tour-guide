package com.smarttour.service;

import com.smarttour.model.TourPackage;
import com.smarttour.repository.TourPackageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TourPackageService {

    private final TourPackageRepository repo;

    public TourPackage create(TourPackage pkg) {
        return repo.save(pkg);
    }

    public List<TourPackage> getAll() {
        return repo.findAll();
    }

    public List<TourPackage> getActive() {
        return repo.findByActiveTrue();
    }

    public TourPackage getById(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Tour package not found: " + id));
    }

    public List<TourPackage> searchByDestination(String keyword) {
        return repo.findByDestinationsContainingIgnoreCase(keyword);
    }

    public List<TourPackage> filterByBudget(double maxPrice) {
        return repo.findByPriceLessThanEqual(maxPrice);
    }

    public List<TourPackage> filterByDuration(int maxDays) {
        return repo.findByDurationDaysLessThanEqual(maxDays);
    }

    public TourPackage update(Long id, TourPackage dto) {
        TourPackage pkg = getById(id);
        pkg.setTitle(dto.getTitle());
        pkg.setDescription(dto.getDescription());
        pkg.setDestinations(dto.getDestinations());
        pkg.setDurationDays(dto.getDurationDays());
        pkg.setPrice(dto.getPrice());
        pkg.setImageUrl(dto.getImageUrl());
        pkg.setActive(dto.isActive());
        return repo.save(pkg);
    }

    public void delete(Long id) {
        TourPackage pkg = getById(id);
        pkg.setActive(false);          // soft delete
        repo.save(pkg);
    }

    public void hardDelete(Long id) {
        repo.deleteById(id);
    }
}
