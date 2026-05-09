package com.example.mall.controller;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.CouponValidationDto;
import com.example.mall.dto.CouponValidationRequest;
import com.example.mall.repository.UserRepository;
import com.example.mall.service.CouponService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;

@RestController
@RequestMapping("/api/coupons")
public class CouponController {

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

    @PostMapping("/validate")
    @PreAuthorize("hasRole('CONSUMER')")
    public ResponseEntity<ApiResponse<CouponValidationDto>> validateCoupon(@Valid @RequestBody CouponValidationRequest request) {
        return ResponseEntity.ok(couponService.validateCoupon(getCurrentUserId(), request));
    }
}
