package com.smarttour.service;

import com.smarttour.model.Customer;
import com.smarttour.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;

    public List<Customer> getAll() {
        return customerRepository.findAll();
    }

    public Optional<Customer> getById(Long id) {
        return customerRepository.findById(id);
    }

    public Customer register(String fullName, String email, String password, String phone, String country) {
        if (customerRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already registered");
        }
        Customer customer = Customer.builder()
                .fullName(fullName)
                .email(email.toLowerCase().trim())
                .password(hashPassword(password))
                .phone(phone)
                .country(country)
                .build();
        return customerRepository.save(customer);
    }

    public Optional<Customer> login(String email, String password) {
        Optional<Customer> customer = customerRepository.findByEmail(email.toLowerCase().trim());
        if (customer.isPresent() && customer.get().getPassword().equals(hashPassword(password))) {
            return customer;
        }
        return Optional.empty();
    }

    public Optional<Customer> findById(Long id) {
        return customerRepository.findById(id);
    }

    public Customer updateProfile(Long id, String fullName, String phone, String country, String address, String password) {
        Customer c = customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found"));
        c.setFullName(fullName);
        c.setPhone(phone);
        c.setCountry(country);
        if (address != null) c.setAddress(address);
        if (password != null && !password.isEmpty()) {
            c.setPassword(hashPassword(password));
        }
        return customerRepository.save(c);
    }

    public Customer update(Long id, Customer updated) {
        Customer c = customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found"));
        c.setFullName(updated.getFullName());
        c.setEmail(updated.getEmail());
        c.setPhone(updated.getPhone());
        c.setCountry(updated.getCountry());
        if (updated.getPassword() != null && !updated.getPassword().isEmpty()) {
            c.setPassword(hashPassword(updated.getPassword()));
        }
        return customerRepository.save(c);
    }

    public void delete(Long id) {
        customerRepository.deleteById(id);
    }

    private String hashPassword(String password) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest(password.getBytes());
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException(e);
        }
    }
}
