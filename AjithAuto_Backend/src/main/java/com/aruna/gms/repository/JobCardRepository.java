package com.aruna.gms.repository;

import com.aruna.gms.model.JobCard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface JobCardRepository extends JpaRepository<JobCard, Long> {

    List<JobCard> findByVehicleRegistrationNumber(String regNo);

    // Filter for Accident repairs awaiting insurance approval
    List<JobCard> findByRepairTypeAndIsEstimateApprovedFalse(JobCard.RepairType type);

    // Track pending balances (Pro-SE: Total - Advance > 0)
    @Query("SELECT j FROM JobCard j WHERE (j.totalAmount - j.advancePayment) > 0 AND j.status = 'COMPLETED'")
    List<JobCard> findPendingPayments();

    Optional<JobCard> findByJobNumber(String jobNumber);
}