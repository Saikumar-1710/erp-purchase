package com.erp.purchase.repository;


import org.springframework.data.jpa.repository.JpaRepository;

import com.erp.purchase.entity.PurchaseOrderItem;

public interface PurchaseOrderItemRepository extends JpaRepository<PurchaseOrderItem, Long> { }
