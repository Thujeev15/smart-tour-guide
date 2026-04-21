package com.smarttour.service;

import com.smarttour.model.Booking;
import com.smarttour.model.Booking.BookingStatus;
import com.smarttour.model.Payment;
import com.smarttour.repository.BookingRepository;
import com.smarttour.repository.ComplaintRepository;
import com.smarttour.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository repo;
    private final ComplaintRepository complaintRepo;
    private final PaymentRepository paymentRepo;

    private static final Map<String, String> PAYMENT_METHOD_MAP = Map.of(
        "card", "CARD",
        "online", "BANK_TRANSFER",
        "cash", "CASH"
    );

    @Transactional
    public Booking create(Booking booking) {
        booking.setStatus(BookingStatus.PENDING);
        // Set guideStatus to PENDING when a guide is selected
        if (booking.getTourGuide() != null) {
            booking.setGuideStatus(Booking.GuideAcceptanceStatus.PENDING);
        }
        Booking saved = repo.save(booking);

        // Automatically create a Payment record
        if (saved.getPaymentMethod() != null) {
            Payment payment = new Payment();
            payment.setBooking(saved);
            payment.setAmount(saved.getTotalAmount());
            payment.setMethod(PAYMENT_METHOD_MAP.getOrDefault(
                saved.getPaymentMethod(), saved.getPaymentMethod().toUpperCase()));
            payment.setStatus(Payment.PaymentStatus.PENDING);
            paymentRepo.save(payment);
        }

        return saved;
    }

    public List<Booking> getAll() {
        return repo.findAll();
    }

    public Booking getById(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found: " + id));
    }

    public List<Booking> getByEmail(String email) {
        return repo.findByCustomerEmail(email);
    }

    public List<Booking> getByStatus(BookingStatus status) {
        return repo.findByStatus(status);
    }

    public Booking update(Long id, Booking dto) {
        Booking b = getById(id);
        b.setCustomerName(dto.getCustomerName());
        b.setCustomerEmail(dto.getCustomerEmail());
        b.setCustomerPhone(dto.getCustomerPhone());
        b.setStartDate(dto.getStartDate());
        b.setEndDate(dto.getEndDate());
        b.setNumberOfGuests(dto.getNumberOfGuests());
        b.setTotalAmount(dto.getTotalAmount());
        if (dto.getTourPackage() != null) b.setTourPackage(dto.getTourPackage());
        if (dto.getTourGuide() != null) b.setTourGuide(dto.getTourGuide());
        if (dto.getGuideStatus() != null) b.setGuideStatus(dto.getGuideStatus());
        return repo.save(b);
    }

    public Booking confirm(Long id) {
        Booking b = getById(id);
        b.setStatus(BookingStatus.CONFIRMED);
        return repo.save(b);
    }

    public Booking cancel(Long id) {
        Booking b = getById(id);
        b.setStatus(BookingStatus.CANCELLED);
        return repo.save(b);
    }

    public Booking complete(Long id) {
        Booking b = getById(id);
        b.setStatus(BookingStatus.COMPLETED);
        return repo.save(b);
    }

    @Transactional
    public void delete(Long id) {
        // Delete related records first to avoid foreign key constraint
        complaintRepo.deleteByBookingId(id);
        paymentRepo.deleteByBookingId(id);
        repo.deleteById(id);
    }

    public List<Booking> getByGuideId(Long guideId) {
        return repo.findByTourGuideId(guideId);
    }

    // --- analytics ---
    public long countAll()        { return repo.countAll(); }
    public long countConfirmed()  { return repo.countConfirmed(); }
    public long countThisMonth()  { return repo.countThisMonth(); }
}
