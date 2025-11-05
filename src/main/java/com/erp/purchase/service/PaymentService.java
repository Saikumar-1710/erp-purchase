package com.erp.purchase.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.erp.purchase.entity.Bill;
import com.erp.purchase.entity.Payment;
import com.erp.purchase.repository.BillRepository;
import com.erp.purchase.repository.PaymentRepository;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepo;
    private final BillRepository billRepo;

    public PaymentService(PaymentRepository paymentRepo, BillRepository billRepo) {
        this.paymentRepo = paymentRepo;
        this.billRepo = billRepo;
    }

    public List<Payment> getAllPayments() {
        return paymentRepo.findAll();
    }

    public Payment getPaymentById(Long id) {
        return paymentRepo.findById(id).orElse(null);
    }

    public Payment createPayment(Payment payment, Long billId) {
        if (payment.getPaymentNumber() == null || payment.getPaymentNumber().isEmpty()) {
            long count = paymentRepo.count() + 1;
            payment.setPaymentNumber(String.format("PAY-%04d", count));
        }

        if (billId != null) {
            Bill bill = billRepo.findById(billId).orElse(null);
            payment.setBill(bill);
        }

        return paymentRepo.save(payment);
    }

    public Payment updatePayment(Long id, Payment updated) {
        Payment existing = getPaymentById(id);
        if (existing == null) return null;

        updated.setId(id);
        if (updated.getPaymentNumber() == null)
            updated.setPaymentNumber(existing.getPaymentNumber());

        return paymentRepo.save(updated);
    }

    public void deletePayment(Long id) {
        paymentRepo.deleteById(id);
    }
}
