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
public class MaterialDto {
    private Long id;
    private String name;
    private String category;
    private String textureUrl;
    private String thumbnailUrl;
    private String colorHex;
    private String materialType;
    private String properties;
    private Boolean isActive;
    private Integer sortOrder;
    private LocalDateTime createdAt;
}
