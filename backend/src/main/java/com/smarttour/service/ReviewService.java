package com.smarttour.service;

import com.smarttour.model.Review;
import com.smarttour.model.TourGuide;
import com.smarttour.repository.ReviewRepository;
import com.smarttour.repository.TourGuideRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository repository;
    private final TourGuideRepository guideRepository;

    public Review create(Review review) {
        Review saved = repository.save(review);

        // Update tour guide rating if review is for a guide
        if (review.getTourGuide() != null) {
            updateGuideRating(review.getTourGuide().getId());
        }

        return saved;
    }

    private void updateGuideRating(Long guideId) {
        Double avgRating = repository.getAverageRatingByGuideId(guideId);
        List<Review> guideReviews = repository.findByTourGuideId(guideId);

        TourGuide guide = guideRepository.findById(guideId).orElse(null);
        if (guide != null && avgRating != null) {
            guide.setRating(Math.round(avgRating * 10.0) / 10.0); // Round to 1 decimal
            guide.setTotalReviews(guideReviews.size());
            guideRepository.save(guide);
        }
    }

    public List<Review> getAll() {
        return repository.findAllOrderByCreatedAtDesc();
    }

    public List<Review> getApproved() {
        return repository.findApprovedReviews();
    }

    public Review getById(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Review not found"));
    }

    public List<Review> getByCustomerEmail(String email) {
        return repository.findByCustomerEmail(email);
    }

    public List<Review> getByPackageId(Long packageId) {
        return repository.findByTourPackageId(packageId);
    }

    public List<Review> getByGuideId(Long guideId) {
        return repository.findByTourGuideId(guideId);
    }

    public Review update(Long id, Review updated) {
        Review existing = getById(id);
        existing.setRating(updated.getRating());
        existing.setComment(updated.getComment());
        existing.setApproved(updated.isApproved());
        return repository.save(existing);
    }

    public void delete(Long id) {
        repository.deleteById(id);
    }

    public long count() {
        return repository.countAll();
    }

    public Double getAverageRatingByPackageId(Long packageId) {
        return repository.getAverageRatingByPackageId(packageId);
    }

    public Double getAverageRatingByGuideId(Long guideId) {
        return repository.getAverageRatingByGuideId(guideId);
    }

    public Review addAdminReply(Review review, String message, String adminName) {
        review.setAdminReplyMessage(message);
        review.setAdminName(adminName != null ? adminName : "Admin");
        review.setAdminReplyDate(LocalDateTime.now());
        return repository.save(review);
    }
}
