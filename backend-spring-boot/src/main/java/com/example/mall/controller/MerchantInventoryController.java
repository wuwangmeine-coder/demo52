package com.example.mall.controller;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.InventorySkuDto;
import com.example.mall.repository.UserRepository;
import com.example.mall.service.InventoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/merchant/inventory")
@PreAuthorize("hasRole('MERCHANT')")
public class MerchantInventoryController {

    @Autowired
    private InventoryService inventoryService;

    @Autowired
    private UserRepository userRepository;

    private Long getCurrentUserId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Current user not found"))
                .getId();
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<InventorySkuDto>>> getInventory() {
        return ResponseEntity.ok(inventoryService.getMerchantInventory(getCurrentUserId()));
    }

    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getInventorySummary() {
        return ResponseEntity.ok(inventoryService.getInventorySummary(getCurrentUserId()));
    }

    @GetMapping("/alerts")
    public ResponseEntity<ApiResponse<List<InventorySkuDto>>> getLowStockAlerts() {
        return ResponseEntity.ok(inventoryService.getLowStockAlerts(getCurrentUserId()));
    }

    @GetMapping("/out-of-stock")
    public ResponseEntity<ApiResponse<List<InventorySkuDto>>> getOutOfStockProducts() {
        return ResponseEntity.ok(inventoryService.getOutOfStockProducts(getCurrentUserId()));
    }

    @PutMapping("/{skuId}/stock")
    public ResponseEntity<ApiResponse<InventorySkuDto>> updateStock(@PathVariable Long skuId,
                                                                     @RequestBody Map<String, Integer> body) {
        Integer quantity = body.get("stockQuantity");
        if (quantity == null) {
            throw new RuntimeException("stockQuantity is required");
        }
        return ResponseEntity.ok(inventoryService.updateStock(getCurrentUserId(), skuId, quantity));
    }

    @PutMapping("/threshold")
    public ResponseEntity<ApiResponse<Void>> updateDefaultThreshold(@RequestBody Map<String, Integer> body) {
        Integer threshold = body.get("threshold");
        if (threshold == null) {
            throw new RuntimeException("threshold is required");
        }
        return ResponseEntity.ok(inventoryService.updateDefaultThreshold(getCurrentUserId(), threshold));
    }
}
