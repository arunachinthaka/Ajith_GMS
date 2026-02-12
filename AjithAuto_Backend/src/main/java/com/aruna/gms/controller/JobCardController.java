package com.aruna.gms.controller;

import com.aruna.gms.dto.MessageResponse;
import com.aruna.gms.model.JobCard;
import com.aruna.gms.model.JobItem;
import com.aruna.gms.service.JobCardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobCardController {

    private final JobCardService jobCardService;

    // Create the initial Job Card
    @PostMapping
    public ResponseEntity<JobCard> createJob(@RequestBody JobCard jobCard) {
        return ResponseEntity.ok(jobCardService.createJobCard(jobCard));
    }

    // Add Parts and Labor to the job and calculate totals
    @PostMapping("/{jobId}/items")
    public ResponseEntity<MessageResponse> addItems(@PathVariable Long jobId, @RequestBody List<JobItem> items) {
        jobCardService.addItemsToJob(jobId, items);
        return ResponseEntity.ok(new MessageResponse("Items added and total updated successfully"));
    }

    // Get a specific job (useful for generating the Invoice/Estimate PDF)
    @GetMapping("/{id}")
    public ResponseEntity<JobCard> getJob(@PathVariable Long id) {
        return ResponseEntity.ok(jobCardService.getJobById(id));
    }

    // Requirement: Print pending customers details to follow up
    @GetMapping("/pending-payments")
    public ResponseEntity<List<JobCard>> getPending() {
        return ResponseEntity.ok(jobCardService.getPendingPayments());
    }

    @PostMapping("/number/{jobNumber}/items")
    public ResponseEntity<MessageResponse> addItemsByNumber(
            @PathVariable String jobNumber,
            @RequestBody List<JobItem> items) {

        jobCardService.addItemsToJobByNumber(jobNumber, items);
        return ResponseEntity.ok(new MessageResponse("Items added to " + jobNumber));
    }

    // UPDATE an item
    @PutMapping("/items/{itemId}")
    public ResponseEntity<MessageResponse> updateItem(@PathVariable Long itemId, @RequestBody JobItem item) {
        jobCardService.updateJobItem(itemId, item);
        return ResponseEntity.ok(new MessageResponse("Item updated and job total recalculated"));
    }

    // DELETE an item
    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<MessageResponse> deleteItem(@PathVariable Long itemId) {
        jobCardService.deleteJobItem(itemId);
        return ResponseEntity.ok(new MessageResponse("Item deleted and job total recalculated"));
    }
    // Update Job Card details (Payments, Status, Insurance) using Job Number
    @PutMapping("/number/{jobNumber}")
    public ResponseEntity<MessageResponse> updateJobByNumber(
            @PathVariable String jobNumber,
            @RequestBody JobCard jobCardData) {

        jobCardService.updateJobCardByNumber(jobNumber, jobCardData);
        return ResponseEntity.ok(new MessageResponse("Job " + jobNumber + " updated successfully"));
    }

}