package com.smarttour.service;

import com.smarttour.model.Payment;
import com.smarttour.model.Payment.PaymentStatus;
import com.smarttour.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository repo;

    public Payment process(Payment payment) {
        payment.setStatus(PaymentStatus.PENDING);
        return repo.save(payment);
    }

    public List<Payment> getAll() {
        return repo.findAll();
    }

    public Payment getById(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Payment not found: " + id));
    }

    public List<Payment> getByBooking(Long bookingId) {
        return repo.findByBookingId(bookingId);
    }

    public List<Payment> getByStatus(PaymentStatus status) {
        return repo.findByStatus(status);
    }

    public Payment markCompleted(Long id, String transactionRef) {
        Payment p = getById(id);
        p.setStatus(PaymentStatus.COMPLETED);
        p.setTransactionRef(transactionRef);
        return repo.save(p);
    }

    public Payment markFailed(Long id) {
        Payment p = getById(id);
        p.setStatus(PaymentStatus.FAILED);
        return repo.save(p);
    }

    public Payment refund(Long id) {
        Payment p = getById(id);
        if (p.getStatus() != PaymentStatus.COMPLETED) {
            throw new RuntimeException("Only completed payments can be refunded");
        }
        p.setStatus(PaymentStatus.REFUNDED);
        p.setRefundedAt(LocalDateTime.now());
        return repo.save(p);
    }

    public Payment updateStatus(Long id, PaymentStatus newStatus) {
        Payment p = getById(id);
        p.setStatus(newStatus);
        if (newStatus == PaymentStatus.COMPLETED) {
            p.setPaidAt(LocalDateTime.now());
        } else if (newStatus == PaymentStatus.REFUNDED) {
            p.setRefundedAt(LocalDateTime.now());
        }
        return repo.save(p);
    }

    public void delete(Long id) {
        if (!repo.existsById(id)) {
            throw new RuntimeException("Payment not found: " + id);
        }
        repo.deleteById(id);
    }

    // --- analytics ---
    public double totalRevenue()   { return repo.totalRevenue(); }
    public double monthlyRevenue() { return repo.monthlyRevenue(); }
}
