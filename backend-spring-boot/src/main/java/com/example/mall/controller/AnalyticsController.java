package com.example.mall.controller;

import com.example.mall.dto.ApiResponse;
import com.example.mall.repository.UserRepository;
import com.example.mall.service.AnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/merchant/analytics")
@CrossOrigin
@PreAuthorize("hasRole('MERCHANT')")
public class AnalyticsController {

    @Autowired
    private AnalyticsService analyticsService;

    @Autowired
    private UserRepository userRepository;

    private Long getCurrentUserId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Current user not found"))
                .getId();
    }

    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSummary() {
        return ResponseEntity.ok(analyticsService.getMerchantSummary(getCurrentUserId()));
    }

    @GetMapping("/top-products")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getTopProducts(@RequestParam(required = false) Integer limit) {
        return ResponseEntity.ok(analyticsService.getTopProducts(getCurrentUserId(), limit));
    }

    @GetMapping("/category-performance")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getCategoryPerformance() {
        return ResponseEntity.ok(analyticsService.getCategoryPerformance(getCurrentUserId()));
    }

    @GetMapping("/customer-insights")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCustomerInsights() {
        return ResponseEntity.ok(analyticsService.getCustomerInsights(getCurrentUserId()));
    }

    @GetMapping("/sales-trend")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getSalesTrend() {
        return ResponseEntity.ok(analyticsService.getDailySalesTrend(getCurrentUserId()));
    }
}
