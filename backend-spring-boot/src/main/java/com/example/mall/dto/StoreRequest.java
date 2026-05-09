package com.example.mall.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.validation.constraints.NotBlank;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StoreRequest {
    @NotBlank
    private String name;
    private String description;
    private String logoUrl;
    private String bannerUrl;
    private String subdomain;
    private String category;
    private String themeColor;
    private String themeLayout;
    private String verificationUrl;
}
