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
public class ConsumerCouponDto {
    private Long userCouponId;
    private Long couponId;
    private String code;
    private Long productId;
    private String productName;
    private String discountType;
    private BigDecimal value;
    private BigDecimal minPurchase;
    private String status;
    private String description;
    private LocalDateTime expiryDate;
    private LocalDateTime claimedAt;
    private LocalDateTime usedAt;
}
