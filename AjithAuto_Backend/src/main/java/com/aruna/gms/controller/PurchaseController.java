package com.aruna.gms.controller;

import com.aruna.gms.dto.MessageResponse;
import com.aruna.gms.model.PurchaseBill;
import com.aruna.gms.service.PurchaseService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/purchases")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173") // Ensure React can connect
public class PurchaseController {

    private final PurchaseService purchaseService;

    // 1. Record a new Bill (Cash, Credit, or Partial)
    @PostMapping
    public ResponseEntity<PurchaseBill> recordBill(@RequestBody PurchaseBill bill) {
        return ResponseEntity.ok(purchaseService.recordBill(bill));
    }

    // 2. View all Bills
    @GetMapping
    public ResponseEntity<List<PurchaseBill>> getAllBills() {
        return ResponseEntity.ok(purchaseService.getAllBills());
    }

    // 3. View only Unpaid/Credit Bills (Debt Tracking)
    @GetMapping("/unpaid")
    public ResponseEntity<List<PurchaseBill>> getUnpaid() {
        return ResponseEntity.ok(purchaseService.getUnpaidBills());
    }

    // 4. View Closed/Fully Paid Bills
    @GetMapping("/closed")
    public ResponseEntity<List<PurchaseBill>> getClosed() {
        return ResponseEntity.ok(purchaseService.getClosedBills());
    }

    // 5. Search by Bill Number or Supplier Name
    @GetMapping("/search")
    public ResponseEntity<List<PurchaseBill>> search(@RequestParam String query) {
        return ResponseEntity.ok(purchaseService.searchBills(query));
    }

    // 6. Update Payment (Pro-SE: When you pay a supplier later)
    @PatchMapping("/{id}/pay")
    public ResponseEntity<MessageResponse> updatePayment(
            @PathVariable("id") Long id,
            @RequestParam("amountToAdd") String amountToAdd) { // Receive as String to avoid parsing errors

        purchaseService.addPaymentToBill(id, new BigDecimal(amountToAdd));
        return ResponseEntity.ok(new MessageResponse("Payment updated successfully"));
    }

    @GetMapping("/overdue")
    public ResponseEntity<List<PurchaseBill>> getOverdue() {
        return ResponseEntity.ok(purchaseService.getOverdueBills());
    }

    @PutMapping("/{id}")
    public ResponseEntity<PurchaseBill> updateBill(@PathVariable Long id, @RequestBody PurchaseBill billDetails) {
        return ResponseEntity.ok(purchaseService.updateBill(id, billDetails));
    }
}