package com.example.mall.controller;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.MerchantProductRequest;
import com.example.mall.dto.ProductDto;
import com.example.mall.entity.User;
import com.example.mall.repository.UserRepository;
import com.example.mall.service.MerchantProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/merchant/products")
@PreAuthorize("hasRole('MERCHANT')")
public class MerchantProductController {

    @Autowired
    private MerchantProductService merchantProductService;

    @Autowired
    private UserRepository userRepository;

    private Long getCurrentUserId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Current user not found"))
                .getId();
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ProductDto>>> getMyProducts() {
        return ResponseEntity.ok(merchantProductService.getMerchantProducts(getCurrentUserId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductDto>> getProductById(@PathVariable Long id) {
        return ResponseEntity.ok(merchantProductService.getMerchantProductById(getCurrentUserId(), id));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ProductDto>> createProduct(@Valid @RequestBody MerchantProductRequest request) {
        return ResponseEntity.ok(merchantProductService.createProduct(getCurrentUserId(), request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductDto>> updateProduct(@PathVariable Long id,
                                                                  @Valid @RequestBody MerchantProductRequest request) {
        return ResponseEntity.ok(merchantProductService.updateProduct(getCurrentUserId(), id, request));
    }

    @PostMapping("/{id}/publish")
    public ResponseEntity<ApiResponse<ProductDto>> publishProduct(@PathVariable Long id) {
        return ResponseEntity.ok(merchantProductService.publishProduct(getCurrentUserId(), id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteProduct(@PathVariable Long id) {
        return ResponseEntity.ok(merchantProductService.deleteProduct(getCurrentUserId(), id));
    }
}
