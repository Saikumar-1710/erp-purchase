package com.erp.purchase.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.erp.purchase.entity.Bill;

public interface BillRepository extends JpaRepository<Bill, Long> {}
