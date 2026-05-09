package com.example.mall.controller;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.ConsumerCouponDto;
import com.example.mall.repository.UserRepository;
import com.example.mall.service.CouponService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/consumer/coupons")
@PreAuthorize("hasRole('CONSUMER')")
public class ConsumerCouponController {

    @Autowired
    private CouponService couponService;

    @Autowired
    private UserRepository userRepository;

    private Long getCurrentUserId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Current user not found"))
                .getId();
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<ApiResponse<java.util.List<ConsumerCouponDto>>> getAvailableCouponsForProduct(
            @PathVariable Long productId) {
        return ResponseEntity.ok(couponService.getAvailableCouponsForProduct(getCurrentUserId(), productId));
    }

    @PostMapping("/claim")
    public ResponseEntity<ApiResponse<ConsumerCouponDto>> claimCoupon(@RequestBody ClaimRequest request) {
        return ResponseEntity.ok(couponService.claimCoupon(getCurrentUserId(), request.getCouponId()));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<java.util.List<ConsumerCouponDto>>> getMyCoupons() {
        return ResponseEntity.ok(couponService.getMyCoupons(getCurrentUserId()));
    }

    @lombok.Data
    public static class ClaimRequest {
        private Long couponId;
    }
}
