package com.aruna.gms.repository;

import com.aruna.gms.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long>{
    // Find customer by phone (most common way to search in a garage)
    Optional<Customer> findByPrimaryPhone(String primaryPhone);

    // Search by name or phone for the React search bar
    List<Customer> findByNameContainingIgnoreCaseOrPrimaryPhoneContaining(String name, String phone);


    // List only active customers
    List<Customer> findByIsActiveTrue();
}
