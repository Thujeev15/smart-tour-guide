package com.smarttour.repository;

import com.smarttour.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByCustomerEmail(String email);
    
    List<Review> findByTourPackageId(Long packageId);
    
    List<Review> findByTourGuideId(Long guideId);
    
    @Query("SELECT r FROM Review r WHERE r.approved = true ORDER BY r.createdAt DESC")
    List<Review> findApprovedReviews();
    
    @Query("SELECT r FROM Review r ORDER BY r.createdAt DESC")
    List<Review> findAllOrderByCreatedAtDesc();
    
    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.tourPackage.id = :packageId")
    Double getAverageRatingByPackageId(Long packageId);
    
    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.tourGuide.id = :guideId")
    Double getAverageRatingByGuideId(Long guideId);
    
    @Query("SELECT COUNT(r) FROM Review r")
    long countAll();
}
