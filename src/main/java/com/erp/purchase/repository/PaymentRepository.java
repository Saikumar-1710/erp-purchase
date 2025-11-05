package com.erp.purchase.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.erp.purchase.entity.Payment;

public interface PaymentRepository extends JpaRepository<Payment, Long> {}