package com.aruna.gms.repository;

import com.aruna.gms.model.PurchaseBill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PurchaseBillRepository extends JpaRepository<PurchaseBill, Long> {

    // Filter by Status (For your "Unpaid" and "Closed" views)
    List<PurchaseBill> findByPaymentStatus(PurchaseBill.PaymentStatus status);

    // Search by Bill Number
    List<PurchaseBill> findByBillNumberContainingIgnoreCase(String billNumber);

    // Search by Supplier Name
    List<PurchaseBill> findBySupplierNameContainingIgnoreCase(String supplierName);

    // Filter Unpaid: Total > Paid
    @Query("SELECT p FROM PurchaseBill p WHERE p.totalAmount > p.paidAmount")
    List<PurchaseBill> findAllUnpaid();

    // Filter Closed: Total <= Paid
    @Query("SELECT p FROM PurchaseBill p WHERE p.paidAmount >= p.totalAmount")
    List<PurchaseBill> findAllClosed();

    // Find Overdue Bills: Balance > 0 AND Due Date < Today
    @Query("SELECT p FROM PurchaseBill p WHERE p.paidAmount < p.totalAmount AND p.dueDate < CURRENT_DATE")
    List<PurchaseBill> findAllOverdue();
}