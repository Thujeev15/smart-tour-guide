package com.smarttour.controller;

import com.smarttour.model.Customer;
import com.smarttour.service.CustomerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/customers")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class CustomerAuthController {

    private final CustomerService customerService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> body) {
        try {
            String fullName = body.get("fullName");
            String email = body.get("email");
            String password = body.get("password");
            String phone = body.getOrDefault("phone", "");
            String country = body.getOrDefault("country", "");

            if (fullName == null || email == null || password == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Full name, email, and password are required"));
            }
            if (password.length() < 6) {
                return ResponseEntity.badRequest().body(Map.of("error", "Password must be at least 6 characters"));
            }

            Customer customer = customerService.register(fullName, email, password, phone, country);
            return ResponseEntity.ok(Map.of(
                    "id", customer.getId(),
                    "fullName", customer.getFullName(),
                    "email", customer.getEmail(),
                    "phone", customer.getPhone() != null ? customer.getPhone() : "",
                    "country", customer.getCountry() != null ? customer.getCountry() : "",
                    "address", customer.getAddress() != null ? customer.getAddress() : "",
                    "message", "Registration successful"
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");

        if (email == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email and password are required"));
        }

        Optional<Customer> customer = customerService.login(email, password);
        if (customer.isPresent()) {
            Customer c = customer.get();
            return ResponseEntity.ok(Map.of(
                    "id", c.getId(),
                    "fullName", c.getFullName(),
                    "email", c.getEmail(),
                    "phone", c.getPhone() != null ? c.getPhone() : "",
                    "country", c.getCountry() != null ? c.getCountry() : "",
                    "address", c.getAddress() != null ? c.getAddress() : "",
                    "message", "Login successful"
            ));
        }
        return ResponseEntity.status(401).body(Map.of("error", "Invalid email or password"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getProfile(@PathVariable Long id) {
        Optional<Customer> customer = customerService.findById(id);
        if (customer.isPresent()) {
            Customer c = customer.get();
            return ResponseEntity.ok(Map.of(
                    "id", c.getId(),
                    "fullName", c.getFullName(),
                    "email", c.getEmail(),
                    "phone", c.getPhone() != null ? c.getPhone() : "",
                    "country", c.getCountry() != null ? c.getCountry() : "",
                    "address", c.getAddress() != null ? c.getAddress() : ""
            ));
        }
        return ResponseEntity.notFound().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateProfile(@PathVariable Long id, @RequestBody Map<String, String> body) {
        try {
            Customer c = customerService.updateProfile(id,
                    body.get("fullName"), body.get("phone"), body.get("country"),
                    body.get("address"), body.get("password"));
            return ResponseEntity.ok(Map.of(
                    "id", c.getId(),
                    "fullName", c.getFullName(),
                    "email", c.getEmail(),
                    "phone", c.getPhone() != null ? c.getPhone() : "",
                    "country", c.getCountry() != null ? c.getCountry() : "",
                    "address", c.getAddress() != null ? c.getAddress() : "",
                    "message", "Profile updated"
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
