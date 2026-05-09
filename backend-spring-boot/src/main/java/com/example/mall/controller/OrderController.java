package com.example.mall.controller;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.CheckoutRequest;
import com.example.mall.dto.MerchantOrderDto;
import com.example.mall.entity.User;
import com.example.mall.repository.UserRepository;
import com.example.mall.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @Autowired
    private UserRepository userRepository;

    private Long getCurrentUserId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Current user not found"))
                .getId();
    }

    @PostMapping("/checkout")
    @PreAuthorize("hasRole('CONSUMER')")
    public ResponseEntity<ApiResponse<List<MerchantOrderDto>>> checkout(@Valid @RequestBody CheckoutRequest request) {
        return ResponseEntity.ok(orderService.checkout(getCurrentUserId(), request));
    }

    @GetMapping
    @PreAuthorize("hasRole('CONSUMER')")
    public ResponseEntity<ApiResponse<List<MerchantOrderDto>>> getMyOrders() {
        return ResponseEntity.ok(orderService.getMyOrders(getCurrentUserId()));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CONSUMER')")
    public ResponseEntity<ApiResponse<List<MerchantOrderDto>>> getMyOrdersAlias() {
        return ResponseEntity.ok(orderService.getMyOrders(getCurrentUserId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MerchantOrderDto>> getOrderById(@PathVariable String id) {
        return ResponseEntity.ok(orderService.getOrderById(getCurrentUserId(), id));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('CONSUMER')")
    public ResponseEntity<ApiResponse<Void>> deleteOrder(@PathVariable String id) {
        return ResponseEntity.ok(orderService.deleteOrder(getCurrentUserId(), id));
    }
}
