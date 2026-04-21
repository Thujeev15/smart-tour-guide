package com.smarttour.controller;

import com.smarttour.model.Admin;
import com.smarttour.model.Customer;
import com.smarttour.service.AdminService;
import com.smarttour.service.CustomerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin-auth")
@RequiredArgsConstructor
public class AdminAuthController {

    private final AdminService adminService;
    private final CustomerService customerService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");

        if (email == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email and password are required"));
        }

        Optional<Admin> admin = adminService.login(email, password);
        if (admin.isPresent()) {
            Admin a = admin.get();
            Map<String, Object> response = new HashMap<>();
            response.put("id", a.getId());
            response.put("fullName", a.getFullName());
            response.put("email", a.getEmail());
            response.put("role", a.getRole().name());
            response.put("phone", a.getPhone() != null ? a.getPhone() : "");
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials or account inactive"));
        }
    }

    // ═══ Customer Management ═══
    @GetMapping("/customers")
    public ResponseEntity<?> getAllCustomers() {
        List<Customer> customers = customerService.getAll();
        List<Map<String, Object>> result = customers.stream().map(c -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", c.getId());
            m.put("fullName", c.getFullName());
            m.put("email", c.getEmail());
            m.put("phone", c.getPhone() != null ? c.getPhone() : "");
            m.put("country", c.getCountry() != null ? c.getCountry() : "");
            m.put("createdAt", c.getCreatedAt() != null ? c.getCreatedAt().toString() : "");
            return m;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/customers/{id}")
    public ResponseEntity<?> getCustomer(@PathVariable Long id) {
        return customerService.getById(id)
                .map(c -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("id", c.getId());
                    m.put("fullName", c.getFullName());
                    m.put("email", c.getEmail());
                    m.put("phone", c.getPhone() != null ? c.getPhone() : "");
                    m.put("country", c.getCountry() != null ? c.getCountry() : "");
                    return ResponseEntity.ok((Object) m);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/customers/{id}")
    public ResponseEntity<?> updateCustomer(@PathVariable Long id, @RequestBody Map<String, String> body) {
        try {
            Customer existing = customerService.getById(id)
                    .orElseThrow(() -> new RuntimeException("Customer not found"));
            
            if (body.containsKey("fullName")) existing.setFullName(body.get("fullName"));
            if (body.containsKey("email")) existing.setEmail(body.get("email"));
            if (body.containsKey("phone")) existing.setPhone(body.get("phone"));
            if (body.containsKey("country")) existing.setCountry(body.get("country"));
            if (body.containsKey("password") && body.get("password") != null && !body.get("password").isEmpty()) {
                existing.setPassword(body.get("password"));
            }

            Customer updated = customerService.update(id, existing);
            Map<String, Object> m = new HashMap<>();
            m.put("id", updated.getId());
            m.put("fullName", updated.getFullName());
            m.put("email", updated.getEmail());
            return ResponseEntity.ok(m);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/customers/{id}")
    public ResponseEntity<?> deleteCustomer(@PathVariable Long id) {
        try {
            customerService.delete(id);
            return ResponseEntity.ok(Map.of("message", "Customer deleted"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ═══ Admin Management (for super admin) ═══
    @GetMapping("/admins")
    public ResponseEntity<?> getAllAdmins() {
        List<Admin> admins = adminService.getAll();
        List<Map<String, Object>> result = admins.stream().map(a -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", a.getId());
            m.put("fullName", a.getFullName());
            m.put("email", a.getEmail());
            m.put("role", a.getRole().name());
            m.put("active", a.isActive());
            m.put("lastLogin", a.getLastLogin() != null ? a.getLastLogin().toString() : "Never");
            return m;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/admins")
    public ResponseEntity<?> createAdmin(@RequestBody Map<String, String> body) {
        try {
            if (adminService.existsByEmail(body.get("email"))) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email already exists"));
            }
            Admin admin = Admin.builder()
                    .fullName(body.get("fullName"))
                    .email(body.get("email"))
                    .password(body.get("password"))
                    .phone(body.getOrDefault("phone", ""))
                    .role(Admin.AdminRole.valueOf(body.getOrDefault("role", "ADMIN")))
                    .active(true)
                    .build();
            Admin saved = adminService.create(admin);
            return ResponseEntity.ok(Map.of("id", saved.getId(), "message", "Admin created"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
