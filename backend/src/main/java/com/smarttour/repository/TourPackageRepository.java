package com.smarttour.repository;

import com.smarttour.model.TourPackage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TourPackageRepository extends JpaRepository<TourPackage, Long> {
    List<TourPackage> findByActiveTrue();
    List<TourPackage> findByDestinationsContainingIgnoreCase(String keyword);
    List<TourPackage> findByPriceLessThanEqual(double maxPrice);
    List<TourPackage> findByDurationDaysLessThanEqual(int maxDays);
}
