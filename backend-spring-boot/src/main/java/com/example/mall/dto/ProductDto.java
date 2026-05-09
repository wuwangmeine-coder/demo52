package com.example.mall.dto;

import com.example.mall.entity.Product;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductDto {
    private Long id;
    private Long storeId;
    private String storeName;
    private String merchantAvatar;
    private String merchantName;
    private String name;
    private String description;
    private BigDecimal basePrice;
    private Long categoryId;
    private String categoryName;
    private Long brandId;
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
    private List<SkuDto> skus;
}
