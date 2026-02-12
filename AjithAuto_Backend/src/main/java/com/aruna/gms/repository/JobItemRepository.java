package com.aruna.gms.repository;

import com.aruna.gms.model.JobCard;
import com.aruna.gms.model.JobItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface JobItemRepository extends JpaRepository<JobItem, Long> {

    // Useful for fetching all parts/labor for a specific Job Card
    List<JobItem> findByJobCardId(Long jobCardId);

    // Useful for inventory reports: Find all instances where a specific part was used
    List<JobItem> findByDescriptionContainingIgnoreCase(String description);


}