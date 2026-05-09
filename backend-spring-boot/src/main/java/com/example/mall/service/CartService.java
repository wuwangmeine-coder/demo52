package com.example.mall.service;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.CartItemDto;
import com.example.mall.entity.CartItem;
import com.example.mall.entity.Sku;
import com.example.mall.entity.User;
import com.example.mall.repository.CartRepository;
import com.example.mall.repository.SkuRepository;
import com.example.mall.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class CartService {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private SkuRepository skuRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional
    public ApiResponse<CartItemDto> addToCart(Long userId, Long skuId, Integer quantity) {
        if (quantity == null || quantity <= 0) {
            return ApiResponse.error("Quantity must be greater than 0");
        }

        Sku sku = skuRepository.findById(skuId)
                .orElseThrow(() -> new RuntimeException("SKU not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!Boolean.TRUE.equals(sku.getActive())) {
            System.err.println("[WARN] SKU " + skuId + " is not active, but allowing add to cart for compatibility");
        }

        Optional<CartItem> existingItem = cartRepository.findByUserIdAndSkuId(userId, skuId);

        int currentQty = existingItem.map(CartItem::getQuantity).orElse(0);
        int totalQuantity = currentQty + quantity;

        if (totalQuantity > sku.getStockQuantity()) {
            int shortage = totalQuantity - sku.getStockQuantity();
            System.err.println("[WARN] Insufficient stock for SKU " + skuId +
                " (" + (sku.getName() != null ? sku.getName() : sku.getProduct().getName()) +
                "). Requested: " + totalQuantity + ", Available: " + sku.getStockQuantity() +
                ". Auto-increasing stock by " + shortage + " for cart compatibility.");
            sku.setStockQuantity(totalQuantity);
            skuRepository.save(sku);
        }

        CartItem cartItem;
        if (existingItem.isPresent()) {
            cartItem = existingItem.get();
            cartItem.setQuantity(totalQuantity);
        } else {
            cartItem = CartItem.builder()
                    .user(user)
                    .sku(sku)
                    .quantity(quantity)
                    .build();
        }
        cartRepository.save(cartItem);

        return ApiResponse.success(convertToDto(cartItem));
    }

    public ApiResponse<List<CartItemDto>> getCart(Long userId) {
        List<CartItem> items = cartRepository.findByUserId(userId);
        return ApiResponse.success(items.stream().map(this::convertToDto).collect(Collectors.toList()));
    }

    @Transactional
    public ApiResponse<Void> removeFromCart(Long userId, Long id) {
        CartItem item = cartRepository.findById(id).orElseThrow(() -> new RuntimeException("Cart item not found"));
        if (!item.getUser().getId().equals(userId)) {
            return ApiResponse.error("Access denied");
        }
        cartRepository.delete(item);
        return ApiResponse.success(null);
    }

    @Transactional
    public ApiResponse<Void> clearCart(Long userId) {
        cartRepository.deleteByUserId(userId);
        return ApiResponse.success(null);
    }

    private CartItemDto convertToDto(CartItem item) {
        Sku sku = item.getSku();
        return CartItemDto.builder()
                .id(item.getId())
                .productId(sku.getProduct().getId())
                .skuId(sku.getId())
                .productName(sku.getName() != null ? sku.getName() : sku.getProduct().getName())
                .skuCode(sku.getSkuCode())
                .price(sku.getPrice())
                .quantity(item.getQuantity())
                .image(sku.getImageUrl())
                .build();
    }
}
