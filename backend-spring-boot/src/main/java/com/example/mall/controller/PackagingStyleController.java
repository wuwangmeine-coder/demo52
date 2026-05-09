package com.example.mall.controller;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.PackagingStyleDto;
import com.example.mall.service.PackagingStyleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/packaging-styles")
@CrossOrigin
public class PackagingStyleController {

    @Autowired
    private PackagingStyleService packagingStyleService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<PackagingStyleDto>>> getPackagingStyles() {
        return ResponseEntity.ok(ApiResponse.success(packagingStyleService.findAll()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PackagingStyleDto>> getPackagingStyle(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(packagingStyleService.findById(id)));
    }
}
