package com.aruna.gms.controller;

import com.aruna.gms.model.Vehicle;
import com.aruna.gms.service.VehicleService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vehicles")
@RequiredArgsConstructor
public class VehicleController {

    private final VehicleService vehicleService;

    // THIS IS THE MISSING ENDPOINT
    @PostMapping("/customer/{customerId}")
    public ResponseEntity<Vehicle> createVehicle(@PathVariable Long customerId, @RequestBody Vehicle vehicle) {
        return ResponseEntity.ok(vehicleService.registerVehicle(customerId, vehicle));
    }

    // List all active vehicles for the garage view
    @GetMapping
    public List<Vehicle> getAllVehicles() {
        return vehicleService.getAllVehicles();
    }

    // Helper for your frontend check
    @GetMapping("/plate/{regNo}")
    public ResponseEntity<Vehicle> getByPlate(@PathVariable String regNo) {
        return ResponseEntity.ok(vehicleService.getVehicleByPlate(regNo));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Vehicle> updateVehicle(@PathVariable Long id, @RequestBody Vehicle vehicle) {
        return ResponseEntity.ok(vehicleService.updateVehicle(id, vehicle));
    }

    @GetMapping("/history/{plate}")
    public ResponseEntity<List<Vehicle>> getHistory(@PathVariable String plate) {
        return ResponseEntity.ok(vehicleService.getVehicleHistory(plate));
    }
}