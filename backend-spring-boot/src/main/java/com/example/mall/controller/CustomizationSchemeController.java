package com.example.mall.controller;

import com.example.mall.dto.*;
import com.example.mall.entity.User;
import com.example.mall.service.CustomizationSchemeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customization")
@CrossOrigin
public class CustomizationSchemeController {

    @Autowired
    private CustomizationSchemeService schemeService;

    @PostMapping("/schemes")
    public ResponseEntity<ApiResponse<CustomizationSchemeDto>> saveScheme(
            @RequestBody SaveSchemeRequest request,
            Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        CustomizationSchemeDto scheme = schemeService.save(user.getId(), request);
        return ResponseEntity.ok(ApiResponse.success(scheme));
    }

    @GetMapping("/schemes")
    public ResponseEntity<ApiResponse<List<CustomizationSchemeDto>>> getUserSchemes(
            Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        return ResponseEntity.ok(ApiResponse.success(schemeService.findByUserId(user.getId())));
    }

    @GetMapping("/schemes/{id}")
    public ResponseEntity<ApiResponse<CustomizationSchemeDto>> getScheme(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(schemeService.findById(id)));
    }

    @PostMapping("/schemes/{id}/share")
    public ResponseEntity<ApiResponse<ShareResponse>> shareScheme(
            @PathVariable Long id,
            @RequestBody ShareRequest request,
            Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        return ResponseEntity.ok(ApiResponse.success(
                schemeService.generateShareLink(user.getId(), id, request)));
    }

    @GetMapping("/shared/{shareCode}")
    public ResponseEntity<ApiResponse<CustomizationSchemeDto>> getSharedScheme(
            @PathVariable String shareCode) {
        return ResponseEntity.ok(ApiResponse.success(schemeService.findByShareCode(shareCode)));
    }

    @DeleteMapping("/schemes/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteScheme(
            @PathVariable Long id,
            Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        schemeService.delete(user.getId(), id);
        return ResponseEntity.ok(ApiResponse.success(null));
    }
}
