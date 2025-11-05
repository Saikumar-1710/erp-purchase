package com.erp.purchase.service;

import com.erp.purchase.entity.Bill;
import com.erp.purchase.entity.PurchaseOrder;
import com.erp.purchase.repository.BillRepository;
import com.erp.purchase.repository.PurchaseOrderRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BillService {
    private final BillRepository billRepo;
    private final PurchaseOrderRepository poRepo;

    public BillService(BillRepository billRepo, PurchaseOrderRepository poRepo) {
        this.billRepo = billRepo;
        this.poRepo = poRepo;
    }

    public List<Bill> getAllBills() {
        return billRepo.findAll();
    }

    public Bill getBillById(Long id) {
        return billRepo.findById(id).orElse(null);
    }

    public Bill createBill(Bill bill, Long purchaseOrderId) {
        if (bill.getBillNo() == null || bill.getBillNo().isEmpty()) {
            long count = billRepo.count() + 1;
            bill.setBillNo(String.format("BILL-%04d", count));
        }

        if (purchaseOrderId != null) {
            PurchaseOrder po = poRepo.findById(purchaseOrderId).orElse(null);
            bill.setPurchaseOrder(po);
        }

        bill.setStatus("Pending");
        return billRepo.save(bill);
    }

    public Bill updateBill(Long id, Bill updated) {
        Bill existing = getBillById(id);
        if (existing == null) return null;

        updated.setId(id);
        if (updated.getBillNo() == null)
            updated.setBillNo(existing.getBillNo());

        return billRepo.save(updated);
    }

    public void deleteBill(Long id) {
        billRepo.deleteById(id);
    }
}
