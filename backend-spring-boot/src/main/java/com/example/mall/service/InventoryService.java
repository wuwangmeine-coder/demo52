package com.example.mall.service;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.InventorySkuDto;
import com.example.mall.entity.Sku;
import com.example.mall.entity.Store;
import com.example.mall.repository.SkuRepository;
import com.example.mall.repository.StoreRepository;
import com.example.mall.entity.ProductStatus;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.math.BigDecimal;
import java.util.stream.Collectors;

@Service
public class InventoryService {

    @Autowired
    private SkuRepository skuRepository;

    @Autowired
    private StoreRepository storeRepository;

    public ApiResponse<List<InventorySkuDto>> getMerchantInventory(Long userId) {
        Store store = getStoreByMerchant(userId);
        List<Sku> skus = skuRepository.findByProductStoreId(store.getId());
        List<InventorySkuDto> dtos = skus.stream()
                .filter(sku -> sku.getProduct().getStatus() == null || sku.getProduct().getStatus() != ProductStatus.DELETED)
                .map(this::convertToDto)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    public ApiResponse<List<InventorySkuDto>> getLowStockAlerts(Long userId) {
        Store store = getStoreByMerchant(userId);
        List<Sku> skus = skuRepository.findByProductStoreIdAndStockQuantityLessThanEqual(store.getId());
        List<InventorySkuDto> dtos = skus.stream()
                .filter(sku -> sku.getProduct().getStatus() == null || sku.getProduct().getStatus() != ProductStatus.DELETED)
                .map(this::convertToDto)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    public ApiResponse<List<InventorySkuDto>> getOutOfStockProducts(Long userId) {
        Store store = getStoreByMerchant(userId);
        List<Sku> skus = skuRepository.findByProductStoreId(store.getId());
        List<InventorySkuDto> dtos = skus.stream()
                .filter(sku -> (sku.getProduct().getStatus() == null || sku.getProduct().getStatus() != ProductStatus.DELETED)
                        && sku.getStockQuantity() == 0)
                .map(this::convertToDto)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    public ApiResponse<Map<String, Object>> getInventorySummary(Long userId) {
        Store store = getStoreByMerchant(userId);
        List<Sku> skus = skuRepository.findByProductStoreId(store.getId());
        
        List<Sku> activeSkus = skus.stream()
                .filter(sku -> sku.getProduct().getStatus() == null || sku.getProduct().getStatus() != ProductStatus.DELETED)
                .collect(Collectors.toList());

        long totalProducts = activeSkus.size();
        long inStockCount = activeSkus.stream()
                .filter(sku -> sku.getStockQuantity() > sku.getLowStockThreshold())
                .count();
        long lowStockCount = activeSkus.stream()
                .filter(sku -> sku.getStockQuantity() > 0 && sku.getStockQuantity() <= sku.getLowStockThreshold())
                .count();
        long outOfStockCount = activeSkus.stream()
                .filter(sku -> sku.getStockQuantity() == 0)
                .count();

        BigDecimal totalValue = activeSkus.stream()
                .map(sku -> sku.getPrice().multiply(BigDecimal.valueOf(sku.getStockQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalProducts", totalProducts);
        summary.put("inStock", inStockCount);
        summary.put("lowStock", lowStockCount);
        summary.put("outOfStock", outOfStockCount);
        summary.put("totalValue", totalValue);

        return ApiResponse.success(summary);
    }

    @Transactional
    public ApiResponse<InventorySkuDto> updateStock(Long userId, Long skuId, Integer stockQuantity) {
        if (stockQuantity == null || stockQuantity < 0) {
            throw new RuntimeException("Invalid stock quantity");
        }

        Store store = getStoreByMerchant(userId);
        Sku sku = skuRepository.findById(skuId)
                .orElseThrow(() -> new RuntimeException("SKU not found"));
        
        if (!sku.getProduct().getStore().getId().equals(store.getId())) {
            throw new RuntimeException("Access denied to SKU");
        }
        
        sku.setStockQuantity(stockQuantity);
        sku = skuRepository.save(sku);
        return ApiResponse.success(convertToDto(sku));
    }

    @Transactional
    public ApiResponse<Void> updateDefaultThreshold(Long userId, Integer threshold) {
        if (threshold == null || threshold < 1) {
            throw new RuntimeException("Invalid threshold value");
        }

        Store store = getStoreByMerchant(userId);
        List<Sku> skus = skuRepository.findByProductStoreId(store.getId());
        
        skus.forEach(sku -> {
            sku.setLowStockThreshold(threshold);
            skuRepository.save(sku);
        });

        return ApiResponse.success(null);
    }

    private Store getStoreByMerchant(Long userId) {
        return storeRepository.findFirstByMerchantIdOrderByCreatedAtDesc(userId)
                .orElseThrow(() -> new RuntimeException("Store not found for merchant"));
    }

    private InventorySkuDto convertToDto(Sku sku) {
        boolean isOutOfStock = sku.getStockQuantity() == 0;
        boolean isLowStock = !isOutOfStock && sku.getStockQuantity() <= sku.getLowStockThreshold();

        String imageUrl = sku.getImageUrl();
        String thumbnail = sku.getProduct().getThumbnail();
        String categoryName = sku.getProduct().getCategory() != null ? 
                sku.getProduct().getCategory().getName() : "Uncategorized";

        return InventorySkuDto.builder()
                .skuId(sku.getId())
                .skuCode(sku.getSkuCode())
                .productId(sku.getProduct().getId())
                .productName(sku.getProduct().getName())
                .variantName(sku.getName())
                .variantDescription(sku.getDescription())
                .price(sku.getPrice())
                .stockQuantity(sku.getStockQuantity())
                .lowStockThreshold(sku.getLowStockThreshold())
                .isLowStock(isLowStock)
                .isOutOfStock(isOutOfStock)
                .imageUrl(imageUrl != null && !imageUrl.isEmpty() ? imageUrl : thumbnail)
                .thumbnail(thumbnail)
                .categoryName(categoryName)
                .lastUpdated(sku.getUpdatedAt())
                .build();
    }
}
