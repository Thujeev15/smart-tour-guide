package com.smarttour.config;

import com.smarttour.model.*;
import com.smarttour.repository.*;
import com.smarttour.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Seeds demo data on first run (only if DB is empty).
 */
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final TourPackageRepository pkgRepo;
    private final TourGuideRepository guideRepo;
    private final BookingRepository bookingRepo;
    private final PaymentRepository paymentRepo;
    private final ComplaintRepository complaintRepo;
    private final AdminService adminService;

    @Override
    public void run(String... args) {
        // Always create default admin if not exists
        adminService.createDefaultAdmin();
        
        if (pkgRepo.count() > 0) return;   // already seeded

        // ── Tour Packages ──
        TourPackage p1 = pkgRepo.save(TourPackage.builder()
                .title("Golden Coast Escape")
                .description("Sun-soaked beaches, historic Galle Fort & sunset cruise along Mirissa coast.")
                .destinations("Bentota, Mirissa, Galle Fort")
                .durationDays(4).price(82000).active(true)
                .createdAt(LocalDateTime.now()).build());

        TourPackage p2 = pkgRepo.save(TourPackage.builder()
                .title("Sigiriya Heritage Trail")
                .description("Climb the ancient rock fortress, explore Dambulla caves & enjoy a Minneriya safari.")
                .destinations("Sigiriya, Dambulla, Minneriya")
                .durationDays(3).price(65000).active(true)
                .createdAt(LocalDateTime.now()).build());

        TourPackage p3 = pkgRepo.save(TourPackage.builder()
                .title("Hill Country Rail Journey")
                .description("Iconic train ride through tea plantations, Kandy temple visit & Nine Arch Bridge.")
                .destinations("Kandy, Nuwara Eliya, Ella")
                .durationDays(5).price(94000).active(true)
                .createdAt(LocalDateTime.now()).build());

        TourPackage p4 = pkgRepo.save(TourPackage.builder()
                .title("Wildlife & Nature Safari")
                .description("Leopards in Yala, elephants in Udawalawe & pristine Wilpattu wilderness.")
                .destinations("Wilpattu, Yala, Udawalawe")
                .durationDays(4).price(99000).active(true)
                .createdAt(LocalDateTime.now()).build());

        // ── Tour Guides ──
        TourGuide g1 = guideRepo.save(TourGuide.builder()
                .name("Afzal H.").email("afzal@smarttour.lk").phone("0767708128")
                .password("guide123")
                .specialization("Wildlife").languages("English, Tamil")
                .location("Wilpattu").rating(4.9).totalReviews(214)
                .available(true).active(true).createdAt(LocalDateTime.now()).build());

        TourGuide g2 = guideRepo.save(TourGuide.builder()
                .name("Nethmi R.").email("nethmi@smarttour.lk").phone("0771234567")
                .password("guide123")
                .specialization("Culture & History").languages("English, Sinhala")
                .location("Sigiriya").rating(4.8).totalReviews(176)
                .available(true).active(true).createdAt(LocalDateTime.now()).build());

        TourGuide g3 = guideRepo.save(TourGuide.builder()
                .name("Pradeep J.").email("pradeep@smarttour.lk").phone("0769876543")
                .password("guide123")
                .specialization("Adventure").languages("English, Hindi")
                .location("Ella").rating(4.9).totalReviews(201)
                .available(true).active(true).createdAt(LocalDateTime.now()).build());

        TourGuide g4 = guideRepo.save(TourGuide.builder()
                .name("Shalini M.").email("shalini@smarttour.lk").phone("0755554321")
                .password("guide123")
                .specialization("Luxury Tours").languages("English, French")
                .location("Galle").rating(4.7).totalReviews(150)
                .available(true).active(true).createdAt(LocalDateTime.now()).build());

        // ── Sample Bookings ──
        Booking b1 = bookingRepo.save(Booking.builder()
                .customerName("John Doe").customerEmail("john@example.com").customerPhone("0771112233")
                .tourPackage(p1).tourGuide(g4)
                .startDate(LocalDate.now().plusDays(10)).endDate(LocalDate.now().plusDays(14))
                .numberOfGuests(2).totalAmount(164000)
                .status(Booking.BookingStatus.CONFIRMED)
                .createdAt(LocalDateTime.now()).build());

        Booking b2 = bookingRepo.save(Booking.builder()
                .customerName("Anika Silva").customerEmail("anika@example.com").customerPhone("0769998877")
                .tourPackage(p2).tourGuide(g2)
                .startDate(LocalDate.now().plusDays(5)).endDate(LocalDate.now().plusDays(8))
                .numberOfGuests(4).totalAmount(260000)
                .status(Booking.BookingStatus.PENDING)
                .createdAt(LocalDateTime.now()).build());

        // ── Sample Payments ──
        paymentRepo.save(Payment.builder()
                .booking(b1).amount(164000).method("CARD")
                .status(Payment.PaymentStatus.COMPLETED)
                .transactionRef("TXN-20260301-001")
                .paidAt(LocalDateTime.now()).build());

        paymentRepo.save(Payment.builder()
                .booking(b2).amount(260000).method("BANK_TRANSFER")
                .status(Payment.PaymentStatus.PENDING)
                .paidAt(LocalDateTime.now()).build());

        // ── Sample Feedback ──
        complaintRepo.save(Complaint.builder()
                .customerName("John Doe").customerEmail("john@example.com")
                .booking(b1).message("Amazing experience with Shalini! Highly recommend the Golden Coast package.")
                .rating(5).type(Complaint.ComplaintType.FEEDBACK)
                .status(Complaint.ComplaintStatus.OPEN)
                .createdAt(LocalDateTime.now()).build());

        System.out.println("✅ Demo data seeded successfully.");
    }
}
