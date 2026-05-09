package com.example.mall.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InventorySkuDto {
    private Long skuId;
    private String skuCode;
    private Long productId;
    private String productName;
    private String variantName;
    private String variantDescription;
    private BigDecimal price;
    private Integer stockQuantity;
    private Integer lowStockThreshold;
    private Boolean isLowStock;
    private Boolean isOutOfStock;
    private String imageUrl;
    private String thumbnail;
    private String categoryName;
    private LocalDateTime lastUpdated;
}
