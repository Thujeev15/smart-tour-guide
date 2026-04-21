package com.smarttour.service;

import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.colors.DeviceRgb;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import com.smarttour.model.Booking;
import com.smarttour.model.Payment;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;

@Service
public class PdfGeneratorService {

    private static final DeviceRgb BRAND_BLUE = new DeviceRgb(14, 165, 233);
    private static final DeviceRgb DARK_BG = new DeviceRgb(15, 23, 42);
    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("dd MMM yyyy");

    public byte[] generateBookingPdf(Booking booking) {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            PdfWriter writer = new PdfWriter(baos);
            PdfDocument pdf = new PdfDocument(writer);
            Document doc = new Document(pdf);

            // Header
            doc.add(new Paragraph("Smart Tour Sri Lanka")
                    .setFontSize(22).setBold().setFontColor(BRAND_BLUE)
                    .setTextAlignment(TextAlignment.CENTER));
            doc.add(new Paragraph("Booking Confirmation")
                    .setFontSize(16).setFontColor(ColorConstants.DARK_GRAY)
                    .setTextAlignment(TextAlignment.CENTER));
            doc.add(new Paragraph(" "));

            // Details table
            Table table = new Table(UnitValue.createPercentArray(new float[]{1, 2}))
                    .useAllAvailableWidth();

            addRow(table, "Booking ID", String.valueOf(booking.getId()));
            addRow(table, "Customer", booking.getCustomerName());
            addRow(table, "Email", booking.getCustomerEmail());
            addRow(table, "Phone", booking.getCustomerPhone() != null ? booking.getCustomerPhone() : "N/A");
            addRow(table, "Package", booking.getTourPackage() != null ? booking.getTourPackage().getTitle() : "N/A");
            addRow(table, "Guide", booking.getTourGuide() != null ? booking.getTourGuide().getName() : "N/A");
            addRow(table, "Start Date", booking.getStartDate() != null ? booking.getStartDate().format(FMT) : "TBD");
            addRow(table, "End Date", booking.getEndDate() != null ? booking.getEndDate().format(FMT) : "TBD");
            addRow(table, "Guests", String.valueOf(booking.getNumberOfGuests()));
            addRow(table, "Total Amount", "LKR " + String.format("%,.2f", booking.getTotalAmount()));
            addRow(table, "Status", booking.getStatus().name());

            doc.add(table);

            doc.add(new Paragraph("\nThank you for choosing Smart Tour Sri Lanka!")
                    .setFontSize(10).setFontColor(ColorConstants.GRAY)
                    .setTextAlignment(TextAlignment.CENTER));

            doc.close();
            return baos.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate booking PDF", e);
        }
    }

    public byte[] generatePaymentPdf(Payment payment) {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            PdfWriter writer = new PdfWriter(baos);
            PdfDocument pdf = new PdfDocument(writer);
            Document doc = new Document(pdf);

            doc.add(new Paragraph("Smart Tour Sri Lanka")
                    .setFontSize(22).setBold().setFontColor(BRAND_BLUE)
                    .setTextAlignment(TextAlignment.CENTER));
            doc.add(new Paragraph("Payment Receipt")
                    .setFontSize(16).setFontColor(ColorConstants.DARK_GRAY)
                    .setTextAlignment(TextAlignment.CENTER));
            doc.add(new Paragraph(" "));

            Table table = new Table(UnitValue.createPercentArray(new float[]{1, 2}))
                    .useAllAvailableWidth();

            addRow(table, "Payment ID", String.valueOf(payment.getId()));
            addRow(table, "Booking ID", String.valueOf(payment.getBooking().getId()));
            addRow(table, "Customer", payment.getBooking().getCustomerName());
            addRow(table, "Amount", "LKR " + String.format("%,.2f", payment.getAmount()));
            addRow(table, "Method", payment.getMethod());
            addRow(table, "Status", payment.getStatus().name());
            addRow(table, "Transaction Ref", payment.getTransactionRef() != null ? payment.getTransactionRef() : "N/A");
            addRow(table, "Paid At", payment.getPaidAt() != null ? payment.getPaidAt().format(DateTimeFormatter.ofPattern("dd MMM yyyy HH:mm")) : "N/A");
            if (payment.getRefundedAt() != null) {
                addRow(table, "Refunded At", payment.getRefundedAt().format(DateTimeFormatter.ofPattern("dd MMM yyyy HH:mm")));
            }

            doc.add(table);

            doc.add(new Paragraph("\nThis is a system-generated receipt.")
                    .setFontSize(10).setFontColor(ColorConstants.GRAY)
                    .setTextAlignment(TextAlignment.CENTER));

            doc.close();
            return baos.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate payment PDF", e);
        }
    }

    private void addRow(Table table, String label, String value) {
        table.addCell(new Cell().add(new Paragraph(label).setBold().setFontSize(11))
                .setBackgroundColor(new DeviceRgb(241, 245, 249)));
        table.addCell(new Cell().add(new Paragraph(value).setFontSize(11)));
    }
}
