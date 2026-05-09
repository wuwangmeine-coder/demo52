package com.example.mall.controller;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.ProductDto;
import com.example.mall.dto.StoreDto;
import com.example.mall.service.StoreService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/stores")
public class StoreController {

    @Autowired
    private StoreService storeService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<StoreDto>>> getAllStores() {
        return ResponseEntity.ok(storeService.getAllStores());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<StoreDto>> getStoreById(@PathVariable Long id) {
        return ResponseEntity.ok(storeService.getStoreById(id));
    }

    @GetMapping("/{id}/products")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getStoreProducts(@PathVariable Long id) {
        return ResponseEntity.ok(storeService.getStoreProducts(id));
    }
}
