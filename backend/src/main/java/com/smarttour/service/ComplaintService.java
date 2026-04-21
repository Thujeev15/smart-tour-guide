package com.smarttour.service;

import com.smarttour.model.Complaint;
import com.smarttour.model.Complaint.ComplaintStatus;
import com.smarttour.model.Complaint.ComplaintType;
import com.smarttour.repository.ComplaintRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ComplaintService {

    private final ComplaintRepository repo;

    public Complaint submit(Complaint complaint) {
        complaint.setStatus(ComplaintStatus.OPEN);
        return repo.save(complaint);
    }

    public List<Complaint> getAll() {
        return repo.findAll();
    }

    public Complaint getById(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found: " + id));
    }

    public List<Complaint> getByStatus(ComplaintStatus status) {
        return repo.findByStatus(status);
    }

    public List<Complaint> getByType(ComplaintType type) {
        return repo.findByType(type);
    }

    public List<Complaint> getByBooking(Long bookingId) {
        return repo.findByBookingId(bookingId);
    }
    
    public List<Complaint> getByCustomerEmail(String email) {
        return repo.findByCustomerEmail(email);
    }
    
    public List<Complaint> getByTourGuide(Long guideId) {
        return repo.findByTourGuideId(guideId);
    }
    
    public long countOpenComplaintsByGuide(Long guideId) {
        return repo.countOpenComplaintsByGuide(guideId);
    }

    public Complaint respond(Long id, String response) {
        Complaint c = getById(id);
        c.setAdminResponse(response);
        c.setStatus(ComplaintStatus.RESPONDED);
        c.setRespondedAt(LocalDateTime.now());
        return repo.save(c);
    }

    public Complaint resolve(Long id) {
        Complaint c = getById(id);
        c.setStatus(ComplaintStatus.RESOLVED);
        return repo.save(c);
    }

    public Complaint remove(Long id) {
        Complaint c = getById(id);
        c.setStatus(ComplaintStatus.REMOVED);
        return repo.save(c);
    }

    public Double averageRating() {
        return repo.averageRating();
    }
}
