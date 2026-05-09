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
public class CustomizationSchemeDto {
    private Long id;
    private Long userId;
    private Long productId;
    private String productName;
    private String name;
    private String description;
    private String configuration;
    private String previewImageUrl;
    private BigDecimal calculatedPrice;
    private String status;
    private String shareCode;
    private LocalDateTime shareExpiresAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
