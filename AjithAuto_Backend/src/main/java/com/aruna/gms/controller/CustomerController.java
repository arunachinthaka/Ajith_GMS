package com.aruna.gms.controller;

import com.aruna.gms.model.Customer;
import com.aruna.gms.service.CustomerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    @PostMapping
    public ResponseEntity<Customer> createCustomer(@RequestBody Customer customer) {
        return ResponseEntity.ok(customerService.saveCustomer(customer));
    }

    @GetMapping
    public List<Customer> getAllCustomers() {
        return customerService.getAllActiveCustomers();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Customer> getCustomer(@PathVariable Long id) {
        return ResponseEntity.ok(customerService.getCustomerById(id));
    }

    @GetMapping("/search")
    public List<Customer> search(@RequestParam String keyword) {
        return customerService.searchCustomers(keyword);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Customer> updateCustomer(@PathVariable Long id, @RequestBody Customer customerDetails) {
        // 1. Set the ID from the URL into the details object
        customerDetails.setId(id);

        // 2. Pass the FULL payload (customerDetails) directly to the service
        // Your service already has the logic to fetch 'existing' and map ALL fields
        Customer updated = customerService.saveUpdatedCustomer(customerDetails);

        return ResponseEntity.ok(updated);
    }

}