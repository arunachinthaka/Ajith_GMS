package com.aruna.gms.repository;

import com.aruna.gms.model.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface VehicleRepository extends JpaRepository<Vehicle, Long> {

    // IMPORTANT: Only find the currently active record for this plate
    @Query("SELECT v FROM Vehicle v WHERE v.registrationNumber = :regNo AND v.isActive = true")
    Optional<Vehicle> findActiveByPlate(String regNo);

    List<Vehicle> findByCustomerIdAndIsActiveTrue(Long customerId);

    // Search by license plate (Registration Number)
    Optional<Vehicle> findByRegistrationNumber(String registrationNumber);

    // List all vehicles for a specific customer ID
    List<Vehicle> findByCustomerId(Long customerId);

    // Search vehicles by partial plate or model for the frontend search
    List<Vehicle> findByRegistrationNumberContainingIgnoreCaseOrModelContainingIgnoreCase(String regNo, String model);

    // Get the complete timeline of a plate
    List<Vehicle> findByRegistrationNumberOrderByIsActiveDescIdDesc(String registrationNumber);
}