package com.example.mall.controller;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.CartItemDto;
import com.example.mall.entity.User;
import com.example.mall.repository.UserRepository;
import com.example.mall.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin
public class CartController {

    @Autowired
    private CartService cartService;

    @Autowired
    private UserRepository userRepository;

    private Long getCurrentUserId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Current user not found"))
                .getId();
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CartItemDto>> addToCart(@RequestBody Map<String, Object> body) {
        Long skuId = Long.parseLong(body.get("skuId").toString());
        Integer quantity = Integer.parseInt(body.get("quantity").toString());
        return ResponseEntity.ok(cartService.addToCart(getCurrentUserId(), skuId, quantity));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<CartItemDto>>> getCart() {
        return ResponseEntity.ok(cartService.getCart(getCurrentUserId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> removeFromCart(@PathVariable Long id) {
        return ResponseEntity.ok(cartService.removeFromCart(getCurrentUserId(), id));
    }

    @DeleteMapping
    public ResponseEntity<ApiResponse<Void>> clearCart() {
        return ResponseEntity.ok(cartService.clearCart(getCurrentUserId()));
    }
}
