package com.aruna.gms.service;

import com.aruna.gms.model.PurchaseBill;
import com.aruna.gms.repository.PurchaseBillRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PurchaseService {
    private final PurchaseBillRepository billRepository;

    public PurchaseBill recordBill(PurchaseBill bill) {
        if (bill.getPaidAmount() == null) bill.setPaidAmount(BigDecimal.ZERO);

        // Auto-set status
        if (bill.getPaidAmount().compareTo(BigDecimal.ZERO) == 0) {
            bill.setPaymentStatus(PurchaseBill.PaymentStatus.CREDIT);
        } else if (bill.getPaidAmount().compareTo(bill.getTotalAmount()) >= 0) {
            bill.setPaymentStatus(PurchaseBill.PaymentStatus.PAID);
        } else {
            bill.setPaymentStatus(PurchaseBill.PaymentStatus.PARTIAL);
        }

        return billRepository.save(bill);
    }

    public List<PurchaseBill> getAllBills() {
        return billRepository.findAll();
    }

    public List<PurchaseBill> getUnpaidBills() {
        return billRepository.findAllUnpaid();
    }

    public List<PurchaseBill> getClosedBills() {
        return billRepository.findAllClosed();
    }

    public List<PurchaseBill> searchBills(String query) {
        // First try to find by Bill Number
        List<PurchaseBill> byBill = billRepository.findByBillNumberContainingIgnoreCase(query);
        if (!byBill.isEmpty()) return byBill;

        // If not found, search by Supplier Name
        return billRepository.findBySupplierNameContainingIgnoreCase(query);
    }

    @Transactional
    public void addPaymentToBill(Long id, BigDecimal amountToAdd) {
        PurchaseBill bill = billRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bill not found"));

        BigDecimal newPaidAmount = bill.getPaidAmount().add(amountToAdd);
        bill.setPaidAmount(newPaidAmount);

        // Reuse your status logic
        recordBill(bill);
    }

    // Add this to your existing service
    public List<PurchaseBill> getOverdueBills() {
        return billRepository.findAllOverdue();
    }

    public PurchaseBill updateBill(Long id, PurchaseBill details) {
        PurchaseBill existing = billRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bill not found"));

        existing.setBillNumber(details.getBillNumber());
        existing.setPurchaseDate(details.getPurchaseDate());
        existing.setDueDate(details.getDueDate());
        existing.setSupplier(details.getSupplier());
        existing.setTotalAmount(details.getTotalAmount());
        existing.setPaidAmount(details.getPaidAmount());

        // Re-run the status logic
        return recordBill(existing);
    }
}
