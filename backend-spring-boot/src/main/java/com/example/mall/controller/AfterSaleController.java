package com.example.mall.controller;

import com.example.mall.dto.AfterSaleDto;
import com.example.mall.dto.ApiResponse;
import com.example.mall.entity.User;
import com.example.mall.repository.UserRepository;
import com.example.mall.service.AfterSaleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/after-sales")
@CrossOrigin
public class AfterSaleController {

    @Autowired
    private AfterSaleService afterSaleService;

    @Autowired
    private UserRepository userRepository;

    private Long getCurrentUserId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Current user not found"))
                .getId();
    }

    @PostMapping("/apply")
    @PreAuthorize("hasAuthority('CONSUMER')")
    public ResponseEntity<ApiResponse<AfterSaleDto>> applyAfterSale(@Valid @RequestBody AfterSaleDto request) {
        return ResponseEntity.ok(afterSaleService.applyAfterSale(getCurrentUserId(), request));
    }

    @GetMapping("/my")
    @PreAuthorize("hasAuthority('CONSUMER')")
    public ResponseEntity<ApiResponse<List<AfterSaleDto>>> getMyAfterSales() {
        return ResponseEntity.ok(afterSaleService.getConsumerAfterSales(getCurrentUserId()));
    }

    @GetMapping("/merchant/all")
    @PreAuthorize("hasAuthority('MERCHANT')")
    public ResponseEntity<ApiResponse<List<AfterSaleDto>>> getMerchantAfterSales() {
        return ResponseEntity.ok(afterSaleService.getMerchantAfterSales(getCurrentUserId()));
    }

    @PutMapping("/process/{id}")
    @PreAuthorize("hasRole('MERCHANT')")
    public ResponseEntity<ApiResponse<AfterSaleDto>> processAfterSale(
            @PathVariable Long id,
            @RequestParam String status) {
        return ResponseEntity.ok(afterSaleService.processAfterSale(getCurrentUserId(), id, status));
    }
}
