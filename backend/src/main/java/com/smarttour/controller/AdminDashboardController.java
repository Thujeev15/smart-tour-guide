package com.smarttour.controller;

import com.smarttour.model.Booking;
import com.smarttour.model.TourGuide;
import com.smarttour.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminDashboardController {

    private final BookingService bookingService;
    private final PaymentService paymentService;
    private final TourGuideService guideService;
    private final TourPackageService packageService;
    private final ComplaintService complaintService;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalBookings", bookingService.countAll());
        stats.put("confirmedBookings", bookingService.countConfirmed());
        stats.put("bookingsThisMonth", bookingService.countThisMonth());
        stats.put("totalRevenue", paymentService.totalRevenue());
        stats.put("monthlyRevenue", paymentService.monthlyRevenue());
        stats.put("activeGuides", guideService.countActive());
        stats.put("totalPackages", packageService.getActive().size());
        stats.put("averageRating", complaintService.averageRating() != null ? complaintService.averageRating() : 0);
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/guide-orders")
    public ResponseEntity<List<Map<String, Object>>> getGuideOrderStats() {
        List<TourGuide> guides = guideService.getAll();
        List<Booking> allBookings = bookingService.getAll();
        
        List<Map<String, Object>> guideStats = guides.stream().map(guide -> {
            Map<String, Object> stats = new HashMap<>();
            stats.put("guideId", guide.getId());
            stats.put("guideName", guide.getName());
            stats.put("guideEmail", guide.getEmail());
            stats.put("guidePhone", guide.getPhone());
            stats.put("specialization", guide.getSpecialization());
            stats.put("available", guide.isAvailable());
            stats.put("rating", guide.getRating());
            stats.put("imageUrl", guide.getImageUrl());
            
            // Count bookings for this guide
            List<Booking> guideBookings = allBookings.stream()
                .filter(b -> b.getTourGuide() != null && b.getTourGuide().getId().equals(guide.getId()))
                .collect(Collectors.toList());
            
            long totalOrders = guideBookings.size();
            long pendingOrders = guideBookings.stream()
                .filter(b -> b.getGuideStatus() == Booking.GuideAcceptanceStatus.PENDING)
                .count();
            long acceptedOrders = guideBookings.stream()
                .filter(b -> b.getGuideStatus() == Booking.GuideAcceptanceStatus.ACCEPTED)
                .count();
            long rejectedOrders = guideBookings.stream()
                .filter(b -> b.getGuideStatus() == Booking.GuideAcceptanceStatus.REJECTED)
                .count();
            long completedOrders = guideBookings.stream()
                .filter(b -> b.getStatus() == Booking.BookingStatus.COMPLETED)
                .count();
            long confirmedOrders = guideBookings.stream()
                .filter(b -> b.getStatus() == Booking.BookingStatus.CONFIRMED)
                .count();
            long cancelledOrders = guideBookings.stream()
                .filter(b -> b.getStatus() == Booking.BookingStatus.CANCELLED)
                .count();
            
            double totalEarnings = guideBookings.stream()
                .filter(b -> b.getStatus() == Booking.BookingStatus.COMPLETED || b.getStatus() == Booking.BookingStatus.CONFIRMED)
                .mapToDouble(Booking::getTotalAmount)
                .sum();
            
            stats.put("totalOrders", totalOrders);
            stats.put("pendingOrders", pendingOrders);
            stats.put("acceptedOrders", acceptedOrders);
            stats.put("rejectedOrders", rejectedOrders);
            stats.put("completedOrders", completedOrders);
            stats.put("confirmedOrders", confirmedOrders);
            stats.put("cancelledOrders", cancelledOrders);
            stats.put("totalEarnings", totalEarnings);
            
            // Calculate acceptance rate
            long decidedOrders = acceptedOrders + rejectedOrders;
            double acceptanceRate = decidedOrders > 0 ? (acceptedOrders * 100.0 / decidedOrders) : 0;
            stats.put("acceptanceRate", Math.round(acceptanceRate));
            
            return stats;
        }).collect(Collectors.toList());
        
        // Sort by total orders descending
        guideStats.sort((a, b) -> Long.compare((Long)b.get("totalOrders"), (Long)a.get("totalOrders")));
        
        return ResponseEntity.ok(guideStats);
    }
}
