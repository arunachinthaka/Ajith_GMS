package com.aruna.gms.service;

import com.aruna.gms.model.JobCard;
import com.aruna.gms.model.JobItem;
import com.aruna.gms.repository.JobCardRepository;
import com.aruna.gms.repository.JobItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class JobCardService {

    private final JobCardRepository jobCardRepository;
    private final JobItemRepository jobItemRepository;

    @Transactional
    public JobCard createJobCard(JobCard jobCard) {
        // 1. Auto-generate Job Number (e.g., JOB-2026-0001)
        String year = String.valueOf(LocalDateTime.now().getYear());
        long count = jobCardRepository.count() + 1;
        jobCard.setJobNumber("JOB-" + year + "-" + String.format("%04d", count));

        // 2. Initial status
        jobCard.setStatus(JobCard.JobStatus.OPEN);

        return jobCardRepository.save(jobCard);
    }

    @Transactional
    public JobCard addItemsToJob(Long jobCardId, List<JobItem> items) {
        JobCard jobCard = jobCardRepository.findById(jobCardId)
                .orElseThrow(() -> new RuntimeException("Job Card not found"));

        BigDecimal runningTotal = BigDecimal.ZERO;

        for (JobItem item : items) {
            // Calculate item total: price * qty
            BigDecimal itemTotal = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            item.setTotalPrice(itemTotal);
            item.setJobCard(jobCard);

            runningTotal = runningTotal.add(itemTotal);
            jobItemRepository.save(item);
        }

        // Apply Tax Logic (18% toggle from your proposal)
        if (Boolean.TRUE.equals(jobCard.getIsTaxEnabled())) {
            runningTotal = runningTotal.multiply(BigDecimal.valueOf(1.18));
        }

        jobCard.setTotalAmount(runningTotal);
        return jobCardRepository.save(jobCard);
    }

    public List<JobCard> getPendingPayments() {
        return jobCardRepository.findPendingPayments();
    }

    public JobCard getJobById(Long id) {
        return jobCardRepository.findById(id).orElseThrow(() -> new RuntimeException("Job Not Found"));
    }

    @Transactional
    public JobCard addItemsToJobByNumber(String jobNumber, List<JobItem> items) {
        // Search by the JOB-2026-XXXX string instead of the numeric ID
        JobCard jobCard = jobCardRepository.findByJobNumber(jobNumber)
                .orElseThrow(() -> new RuntimeException("Job Number " + jobNumber + " not found"));

        BigDecimal currentItemsTotal = BigDecimal.ZERO;

        for (JobItem item : items) {
            BigDecimal itemTotal = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            item.setTotalPrice(itemTotal);
            item.setJobCard(jobCard);

            currentItemsTotal = currentItemsTotal.add(itemTotal);
            jobItemRepository.save(item);
        }

        // Pro-Tip: Add the new items to the existing totalAmount
        // so you don't overwrite previous parts added
        BigDecimal newTotal = jobCard.getTotalAmount().add(currentItemsTotal);

        if (Boolean.TRUE.equals(jobCard.getIsTaxEnabled())) {
            // Note: Be careful here, you should apply tax to the subtotal
            // usually at the final billing stage to avoid double-taxing.
        }

        jobCard.setTotalAmount(newTotal);
        return jobCardRepository.save(jobCard);
    }

    // 1. Delete Job Item
    @Transactional
    public void deleteJobItem(Long itemId) {
        JobItem item = jobItemRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Item not found"));

        JobCard jobCard = item.getJobCard();
        jobItemRepository.delete(item);

        // Recalculate the whole job total after deletion
        recalculateJobTotal(jobCard.getId());
    }

    // 2. Update Job Item (e.g., changing quantity or price)
    @Transactional
    public JobItem updateJobItem(Long itemId, JobItem updatedItem) {
        JobItem existingItem = jobItemRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Item not found"));

        existingItem.setDescription(updatedItem.getDescription());
        existingItem.setQuantity(updatedItem.getQuantity());
        existingItem.setUnitPrice(updatedItem.getUnitPrice());

        // Recalculate item total
        existingItem.setTotalPrice(existingItem.getUnitPrice().multiply(BigDecimal.valueOf(existingItem.getQuantity())));

        JobItem savedItem = jobItemRepository.save(existingItem);

        // Recalculate the parent JobCard total
        recalculateJobTotal(existingItem.getJobCard().getId());

        return savedItem;
    }

    // 3. Helper Method to sync JobCard Total
    @Transactional
    public void recalculateJobTotal(Long jobCardId) {
        JobCard jobCard = jobCardRepository.findById(jobCardId).get();
        List<JobItem> items = jobItemRepository.findByJobCardId(jobCardId);

        BigDecimal subTotal = items.stream()
                .map(JobItem::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Re-apply Tax if enabled
        if (Boolean.TRUE.equals(jobCard.getIsTaxEnabled())) {
            subTotal = subTotal.multiply(BigDecimal.valueOf(1.18));
        }

        jobCard.setTotalAmount(subTotal);
        jobCardRepository.save(jobCard);
    }

    @Transactional
    public JobCard updateJobCardByNumber(String jobNumber, JobCard updateData) {
        JobCard jobCard = jobCardRepository.findByJobNumber(jobNumber)
                .orElseThrow(() -> new RuntimeException("Job Number " + jobNumber + " not found"));

        // 1. Update Financials (Payments)
        if (updateData.getAdvancePayment() != null) {
            jobCard.setAdvancePayment(updateData.getAdvancePayment());
        }

        // 2. Update Status (e.g., from OPEN to COMPLETED or DELIVERED)
        if (updateData.getStatus() != null) {
            jobCard.setStatus(updateData.getStatus());
        }

        // 3. Update Insurance/Accident info if applicable
        if (updateData.getInsuranceCompany() != null) jobCard.setInsuranceCompany(updateData.getInsuranceCompany());
        if (updateData.getIsEstimateApproved() != null) jobCard.setIsEstimateApproved(updateData.getIsEstimateApproved());
        if (updateData.getIsPrivilegeReleaseCollected() != null) jobCard.setIsPrivilegeReleaseCollected(updateData.getIsPrivilegeReleaseCollected());

        // 4. Update Tax Toggle and Recalculate if changed
        if (updateData.getIsTaxEnabled() != null && !updateData.getIsTaxEnabled().equals(jobCard.getIsTaxEnabled())) {
            jobCard.setIsTaxEnabled(updateData.getIsTaxEnabled());
            // Call the recalculate method we built earlier to adjust total with 18% tax
            recalculateJobTotal(jobCard.getId());
        }

        return jobCardRepository.save(jobCard);
    }
}