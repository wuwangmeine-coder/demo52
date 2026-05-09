package com.example.mall.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PackagingStyleDto {
    private Long id;
    private String name;
    private String description;
    private String modelUrl;
    private String textureUrl;
    private String thumbnailUrl;
    private BigDecimal basePrice;
    private String materialType;
    private String availableColors;
    private String dimensions;
}
