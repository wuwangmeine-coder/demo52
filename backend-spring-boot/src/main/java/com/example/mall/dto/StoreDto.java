package com.example.mall.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StoreDto {
    private Long id;
    private String name;
    private String description;
    private String logoUrl;
    private String bannerUrl;
    private String subdomain;
    private String category;
    private String themeColor;
    private String themeLayout;
    private String verificationUrl;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
