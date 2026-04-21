package com.smarttour.repository;

import com.smarttour.model.Payment;
import com.smarttour.model.Payment.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByBookingId(Long bookingId);
    void deleteByBookingId(Long bookingId);
    List<Payment> findByStatus(PaymentStatus status);

    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM Payment p WHERE p.status = 'COMPLETED'")
    double totalRevenue();

    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM Payment p WHERE p.status = 'COMPLETED' AND MONTH(p.paidAt) = MONTH(CURRENT_DATE) AND YEAR(p.paidAt) = YEAR(CURRENT_DATE)")
    double monthlyRevenue();
}
