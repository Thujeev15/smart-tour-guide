package com.smarttour.repository;

import com.smarttour.model.Complaint;
import com.smarttour.model.Complaint.ComplaintStatus;
import com.smarttour.model.Complaint.ComplaintType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    List<Complaint> findByStatus(ComplaintStatus status);
    List<Complaint> findByType(ComplaintType type);
    List<Complaint> findByBookingId(Long bookingId);
    void deleteByBookingId(Long bookingId);
    List<Complaint> findByCustomerEmail(String email);
    List<Complaint> findByTourGuideId(Long guideId);
    
    @Query("SELECT COUNT(c) FROM Complaint c WHERE c.tourGuide.id = :guideId AND c.type = 'COMPLAINT' AND c.status != 'RESOLVED'")
    long countOpenComplaintsByGuide(Long guideId);

    @Query("SELECT AVG(c.rating) FROM Complaint c WHERE c.type = 'FEEDBACK'")
    Double averageRating();
}
