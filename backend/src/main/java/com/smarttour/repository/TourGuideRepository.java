package com.smarttour.repository;

import com.smarttour.model.TourGuide;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface TourGuideRepository extends JpaRepository<TourGuide, Long> {
    List<TourGuide> findByActiveTrueAndAvailableTrue();
    List<TourGuide> findByActiveTrue();
    List<TourGuide> findBySpecializationContainingIgnoreCase(String spec);
    List<TourGuide> findByLanguagesContainingIgnoreCase(String language);
    List<TourGuide> findByLocationContainingIgnoreCase(String location);
    
    // Use List to handle potential duplicates gracefully
    List<TourGuide> findAllByEmail(String email);
    
    // Get first match only (avoids NonUniqueResultException)
    @Query("SELECT g FROM TourGuide g WHERE g.email = ?1 ORDER BY g.id ASC")
    List<TourGuide> findByEmailOrderById(String email);
    
    boolean existsByEmail(String email);
}
