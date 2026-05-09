package com.example.mall.controller;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.StoreDto;
import com.example.mall.dto.StoreRequest;
import com.example.mall.repository.UserRepository;
import com.example.mall.service.MerchantStoreService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/merchant/store")
@PreAuthorize("hasRole('MERCHANT')")
public class MerchantStoreController {

    @Autowired
    private MerchantStoreService merchantStoreService;

    @Autowired
    private UserRepository userRepository;

    private Long getCurrentUserId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Current user not found"))
                .getId();
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<StoreDto>> getMyStore(@RequestParam(required = false) Long storeId) {
        return ResponseEntity.ok(merchantStoreService.getMyStore(getCurrentUserId(), storeId));
    }

    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<StoreDto>>> getMyStores() {
        return ResponseEntity.ok(merchantStoreService.getMyStores(getCurrentUserId()));
    }

    @PostMapping("/profile")
    public ResponseEntity<ApiResponse<StoreDto>> createStore(@Valid @RequestBody StoreRequest request) {
        return ResponseEntity.ok(merchantStoreService.createStore(getCurrentUserId(), request));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<StoreDto>> updateStore(@RequestParam(required = false) Long storeId, @Valid @RequestBody StoreRequest request) {
        return ResponseEntity.ok(merchantStoreService.updateStore(getCurrentUserId(), storeId, request));
    }

    @PutMapping("/business-hours")
    public ResponseEntity<ApiResponse<StoreDto>> updateBusinessHours(@RequestParam(required = false) Long storeId, @RequestBody Object businessHours) {
        // Placeholder for now
        return ResponseEntity.ok(ApiResponse.success(merchantStoreService.getMyStore(getCurrentUserId(), storeId).getData()));
    }

    @PutMapping("/contact")
    public ResponseEntity<ApiResponse<StoreDto>> updateContact(@RequestParam(required = false) Long storeId, @RequestBody Object contact) {
        // Placeholder for now
        return ResponseEntity.ok(ApiResponse.success(merchantStoreService.getMyStore(getCurrentUserId(), storeId).getData()));
    }

    @DeleteMapping("/profile")
    public ResponseEntity<ApiResponse<Void>> deleteStore(@RequestParam(required = false) Long storeId) {
        return ResponseEntity.ok(merchantStoreService.deleteStore(getCurrentUserId(), storeId));
    }
}
