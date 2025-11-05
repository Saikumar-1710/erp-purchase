package com.erp.purchase.controller;

import com.erp.purchase.entity.PurchaseOrder;
import com.erp.purchase.service.PurchaseOrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/purchase-orders")
@CrossOrigin(origins = "http://localhost:3000")
public class PurchaseOrderController {
    private final PurchaseOrderService service;

    public PurchaseOrderController(PurchaseOrderService service) {
        this.service = service;
    }

    @GetMapping
    public List<PurchaseOrder> getAll() { return service.getAll(); }

    @GetMapping("/{id}")
    public ResponseEntity<PurchaseOrder> getById(@PathVariable Long id) {
        PurchaseOrder po = service.getById(id);
        return po != null ? ResponseEntity.ok(po) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public PurchaseOrder create(@RequestBody PurchaseOrder po) {
        return service.save(po);
    }

    @PutMapping("/{id}")
    public ResponseEntity<PurchaseOrder> update(@PathVariable Long id, @RequestBody PurchaseOrder updated) {
        PurchaseOrder po = service.getById(id);
        if (po == null) return ResponseEntity.notFound().build();
        updated.setId(id);
        return ResponseEntity.ok(service.save(updated));
    }

    @PostMapping("/{id}/attachment")
    public ResponseEntity<String> uploadFile(@PathVariable Long id, @RequestParam("file") MultipartFile file) throws IOException {
        PurchaseOrder po = service.getById(id);
        if (po == null) return ResponseEntity.notFound().build();
        po.setAttachment(file.getBytes());
        service.save(po);
        return ResponseEntity.ok("File uploaded");
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) { service.delete(id); }
}
