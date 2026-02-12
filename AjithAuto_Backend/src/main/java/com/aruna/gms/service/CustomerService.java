package com.aruna.gms.service;

import com.aruna.gms.model.Customer;
import com.aruna.gms.repository.CustomerRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;

    public Customer saveCustomer(Customer customer) {
        // Business Logic: Check if phone already exists to prevent duplicates
        customerRepository.findByPrimaryPhone(customer.getPrimaryPhone())
                .ifPresent(c -> { throw new RuntimeException("Phone number already registered"); });
        if (customer.getIsActive() == null) {
            customer.setIsActive(true);
        }
        return customerRepository.save(customer);
    }

    public List<Customer> getAllActiveCustomers() {
        return customerRepository.findAll();
    }

    public Customer getCustomerById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + id));
    }

    public List<Customer> searchCustomers(String keyword) {
        return customerRepository.findByNameContainingIgnoreCaseOrPrimaryPhoneContaining(keyword, keyword);
    }

    @Transactional
    public Customer saveUpdatedCustomer(Customer customer) {
        Customer existing = customerRepository.findById(customer.getId())
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        // Explicitly map every field
        existing.setName(customer.getName());
        existing.setPrimaryPhone(customer.getPrimaryPhone());
        existing.setSecondaryPhone(customer.getSecondaryPhone());
        existing.setEmail(customer.getEmail());
        existing.setAddress(customer.getAddress());
        existing.setNote(customer.getNote());

        // Fix: Force boolean value to avoid mapping errors
        if (customer.getIsActive() != null) {
            existing.setIsActive(customer.getIsActive());
        }

        if (customer.getCustomerType() == Customer.CustomerType.CORPORATE) {
            existing.setVatNumber(customer.getVatNumber());
            existing.setFleetManagerName(customer.getFleetManagerName());
        }

        return customerRepository.save(existing);
    }
}
