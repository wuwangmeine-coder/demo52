package com.example.mall.controller;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.MerchantOrderDto;
import com.example.mall.repository.UserRepository;
import com.example.mall.service.MerchantOrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/merchant/orders")
@PreAuthorize("hasRole('MERCHANT')")
public class MerchantOrderController {

    @Autowired
    private MerchantOrderService merchantOrderService;

    @Autowired
    private UserRepository userRepository;

    private Long getCurrentUserId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Current user not found"))
                .getId();
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<MerchantOrderDto>>> getMyOrders(
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(merchantOrderService.getMerchantOrders(getCurrentUserId(), status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MerchantOrderDto>> getOrderById(@PathVariable String id) {
        return ResponseEntity.ok(merchantOrderService.getMerchantOrderById(getCurrentUserId(), id));
    }

    @PutMapping("/{id}/ship")
    public ResponseEntity<ApiResponse<MerchantOrderDto>> shipOrder(@PathVariable String id,
                                                                    @RequestBody(required = false) Map<String, String> body) {
        String tracking = body != null ? body.get("tracking") : null;
        return ResponseEntity.ok(merchantOrderService.shipOrder(getCurrentUserId(), id, tracking));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<MerchantOrderDto>> updateOrderStatus(@PathVariable String id,
                                                                           @RequestBody Map<String, String> body) {
        String status = body.get("status");
        return ResponseEntity.ok(merchantOrderService.updateOrderStatus(getCurrentUserId(), id, status));
    }
}
