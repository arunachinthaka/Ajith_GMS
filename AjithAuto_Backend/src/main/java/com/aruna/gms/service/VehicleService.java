package com.aruna.gms.service;

import com.aruna.gms.model.Customer;
import com.aruna.gms.model.Vehicle;
import com.aruna.gms.repository.CustomerRepository;
import com.aruna.gms.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class VehicleService {

    private final VehicleRepository vehicleRepository;
    private final CustomerRepository customerRepository;

    public Vehicle registerVehicle(Long customerId, Vehicle vehicleDetails) {
        Customer newCustomer = customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        Optional<Vehicle> activeVehicle = vehicleRepository.findActiveByPlate(vehicleDetails.getRegistrationNumber());

        if (activeVehicle.isPresent()) {
            Vehicle existingRecord = activeVehicle.get();

            // SCENARIO A: If the owner is the SAME, just update the existing record.
            // DO NOT create a new one, DO NOT set to inactive.
            if (existingRecord.getCustomer().getId().equals(customerId)) {
                return updateVehicle(existingRecord.getId(), vehicleDetails);
            }

            // SCENARIO B: If the owner is DIFFERENT, this is a Transfer.
            // Deactivate the old owner's record.
            existingRecord.setIsActive(false);
            vehicleRepository.save(existingRecord);
        }

        // SCENARIO C: Create the NEW record for the new owner (or first-time registration)
        Vehicle newRecord = new Vehicle();
        newRecord.setRegistrationNumber(vehicleDetails.getRegistrationNumber());
        newRecord.setBrand(vehicleDetails.getBrand());
        newRecord.setModel(vehicleDetails.getModel());
        newRecord.setEngineNumber(vehicleDetails.getEngineNumber());
        newRecord.setChassisNumber(vehicleDetails.getChassisNumber());
        newRecord.setNote(vehicleDetails.getNote());
        newRecord.setCustomer(newCustomer);
        newRecord.setIsActive(true);

        return vehicleRepository.save(newRecord);
    }

    // Ensure all other fetch methods use the isActive filter
    public List<Vehicle> getAllVehicles() {
        return vehicleRepository.findAll().stream()
                .filter(Vehicle::getIsActive)
                .toList();
    }

    // NEW: Update existing vehicle
    public Vehicle updateVehicle(Long id, Vehicle vehicleDetails) {
        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vehicle not found"));

        // ONLY check for duplicates if the plate number is being changed to something else
        if (!vehicle.getRegistrationNumber().equalsIgnoreCase(vehicleDetails.getRegistrationNumber())) {
            vehicleRepository.findActiveByPlate(vehicleDetails.getRegistrationNumber())
                    .ifPresent(v -> {
                        throw new RuntimeException("The new plate number " + v.getRegistrationNumber() + " is already active for another customer.");
                    });
        }

        // Standard update: No new records created, no one set to inactive
        vehicle.setRegistrationNumber(vehicleDetails.getRegistrationNumber());
        vehicle.setBrand(vehicleDetails.getBrand());
        vehicle.setModel(vehicleDetails.getModel());
        vehicle.setEngineNumber(vehicleDetails.getEngineNumber());
        vehicle.setChassisNumber(vehicleDetails.getChassisNumber());
        vehicle.setNote(vehicleDetails.getNote());

        return vehicleRepository.save(vehicle);
    }

    public List<Vehicle> getVehiclesByCustomer(Long customerId) {
        return vehicleRepository.findByCustomerId(customerId);
    }

    public Vehicle getVehicleByPlate(String regNo) {
        // Return the active vehicle if it exists, otherwise return null
        // This prevents the "Vehicle not found" error during new registration
        return vehicleRepository.findActiveByPlate(regNo).orElse(null);
    }

    public Vehicle transferVehicle(Long newCustomerId, Vehicle vehicleDetails) {
        // 1. Find the existing active record for this plate
        Vehicle oldRecord = vehicleRepository.findByRegistrationNumber(vehicleDetails.getRegistrationNumber())
                .orElseThrow(() -> new RuntimeException("Original vehicle record not found"));

        // 2. Deactivate old record
        oldRecord.setIsActive(false);
        vehicleRepository.save(oldRecord);

        // 3. Create a new record for the new customer
        Customer newCustomer = customerRepository.findById(newCustomerId)
                .orElseThrow(() -> new RuntimeException("New customer not found"));

        Vehicle newRecord = new Vehicle();
        newRecord.setRegistrationNumber(vehicleDetails.getRegistrationNumber());
        newRecord.setBrand(vehicleDetails.getBrand());
        newRecord.setModel(vehicleDetails.getModel());
        newRecord.setEngineNumber(vehicleDetails.getEngineNumber());
        newRecord.setChassisNumber(vehicleDetails.getChassisNumber());
        newRecord.setNote(vehicleDetails.getNote());
        newRecord.setCustomer(newCustomer);
        newRecord.setIsActive(true);

        return vehicleRepository.save(newRecord);
    }

    public List<Vehicle> getVehicleHistory(String registrationNumber) {
        return vehicleRepository.findByRegistrationNumberOrderByIsActiveDescIdDesc(registrationNumber);
    }
}