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
public class CouponDto {
    private Long id;
    private Long productId;
    private String productName;
    private String code;
    private String discountType;
    private BigDecimal value;
    private BigDecimal minPurchase;
    private BigDecimal maxDiscount;
    private Integer usageLimit;
    private Integer usedCount;
    private String status;
    private String description;
    private LocalDateTime validFrom;
    private LocalDateTime expiryDate;
    private LocalDateTime usedAt;
    private LocalDateTime createdAt;
}
