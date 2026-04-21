package com.smarttour.controller;

import com.smarttour.model.Booking;
import com.smarttour.model.Payment;
import com.smarttour.service.BookingService;
import com.smarttour.service.PaymentService;
import com.smarttour.service.PdfGeneratorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/pdf")
@RequiredArgsConstructor
public class PdfController {

    private final PdfGeneratorService pdfService;
    private final BookingService bookingService;
    private final PaymentService paymentService;

    @GetMapping("/booking/{id}")
    public ResponseEntity<byte[]> bookingPdf(@PathVariable Long id) {
        Booking booking = bookingService.getById(id);
        byte[] pdf = pdfService.generateBookingPdf(booking);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=booking_" + id + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    @GetMapping("/payment/{id}")
    public ResponseEntity<byte[]> paymentPdf(@PathVariable Long id) {
        Payment payment = paymentService.getById(id);
        byte[] pdf = pdfService.generatePaymentPdf(payment);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=payment_" + id + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }
}
