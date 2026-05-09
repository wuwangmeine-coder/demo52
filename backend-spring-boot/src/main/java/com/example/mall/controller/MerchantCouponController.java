package com.example.mall.controller;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.CouponDto;
import com.example.mall.dto.MerchantCouponRequest;
import com.example.mall.repository.UserRepository;
import com.example.mall.service.CouponService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/merchant/coupons")
@PreAuthorize("hasRole('MERCHANT')")
public class MerchantCouponController {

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

    @GetMapping
    public ResponseEntity<ApiResponse<List<CouponDto>>> getCoupons() {
        return ResponseEntity.ok(couponService.getMerchantCoupons(getCurrentUserId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CouponDto>> getCoupon(@PathVariable Long id) {
        return ResponseEntity.ok(couponService.getMerchantCouponById(getCurrentUserId(), id));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<List<CouponDto>>> createCoupons(@Valid @RequestBody MerchantCouponRequest request) {
        return ResponseEntity.ok(couponService.createCoupons(getCurrentUserId(), request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CouponDto>> updateCoupon(@PathVariable Long id,
                                                               @Valid @RequestBody MerchantCouponRequest request) {
        return ResponseEntity.ok(couponService.updateCoupon(getCurrentUserId(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCoupon(@PathVariable Long id) {
        return ResponseEntity.ok(couponService.deleteCoupon(getCurrentUserId(), id));
    }
}
