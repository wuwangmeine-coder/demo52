package com.example.mall.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MerchantProductRequest {
    private Long storeId;

    private String name; // Optional: If not provided, will use first SKU's name

    private String description;

    @NotNull
    private BigDecimal basePrice;

    private Long categoryId;

    private Long brandId;

    private String categoryName;

    private String brandName;

    private String status;
    private String tags;
    private String thumbnail;
    private String images;
    private String modelUrl;
    private BigDecimal weight;
    private String dimensions;
    private String visibility;
    private String seo;

    private List<SkuRequest> skus;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SkuRequest {
        private String skuCode;
        private String name;
        private String description; // Variant-specific description
        private BigDecimal price;
        private Integer stockQuantity;
        private Integer lowStockThreshold;
        private String imageUrl;
        private String modelUrl;
        private Boolean active;
    }
}
