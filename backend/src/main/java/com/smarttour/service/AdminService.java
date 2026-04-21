package com.smarttour.service;

import com.smarttour.model.Admin;
import com.smarttour.repository.AdminRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final AdminRepository adminRepository;

    public List<Admin> getAll() {
        return adminRepository.findAll();
    }

    public Optional<Admin> getById(Long id) {
        return adminRepository.findById(id);
    }

    public Optional<Admin> findByEmail(String email) {
        return adminRepository.findByEmail(email);
    }

    public boolean existsByEmail(String email) {
        return adminRepository.existsByEmail(email);
    }

    public Admin create(Admin admin) {
        return adminRepository.save(admin);
    }

    public Admin update(Long id, Admin updated) {
        Admin existing = adminRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Admin not found"));
        existing.setFullName(updated.getFullName());
        existing.setEmail(updated.getEmail());
        if (updated.getPassword() != null && !updated.getPassword().isEmpty()) {
            existing.setPassword(updated.getPassword());
        }
        existing.setPhone(updated.getPhone());
        existing.setRole(updated.getRole());
        existing.setActive(updated.isActive());
        return adminRepository.save(existing);
    }

    public void delete(Long id) {
        adminRepository.deleteById(id);
    }

    public Optional<Admin> login(String email, String password) {
        Optional<Admin> admin = adminRepository.findByEmail(email);
        if (admin.isPresent() && admin.get().getPassword().equals(password) && admin.get().isActive()) {
            Admin a = admin.get();
            a.setLastLogin(LocalDateTime.now());
            adminRepository.save(a);
            return Optional.of(a);
        }
        return Optional.empty();
    }

    public void createDefaultAdmin() {
        if (!existsByEmail("admin@smarttour.lk")) {
            Admin defaultAdmin = Admin.builder()
                    .fullName("Super Admin")
                    .email("admin@smarttour.lk")
                    .password("admin123")
                    .role(Admin.AdminRole.SUPER_ADMIN)
                    .active(true)
                    .build();
            adminRepository.save(defaultAdmin);
        }
    }
}
