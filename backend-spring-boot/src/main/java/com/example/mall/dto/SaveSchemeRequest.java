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
public class SaveSchemeRequest {
    private Long productId;
    private String name;
    private String description;
    private String configuration;
    private String previewImageUrl;
    private BigDecimal calculatedPrice;
    private String status;
}
