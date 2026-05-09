package com.example.mall.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.validation.constraints.DecimalMin;
import javax.validation.constraints.Min;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MerchantCouponRequest {
    @NotNull
    private Long productId;

    private String code;

    private String codePrefix;

    @NotBlank
    private String discountType;

    @NotNull
    @DecimalMin(value = "0.01")
    private BigDecimal value;

    @DecimalMin(value = "0.00")
    private BigDecimal minPurchase;

    @DecimalMin(value = "0.00")
    private BigDecimal maxDiscount;

    @Min(1)
    private Integer quantity;

    private String description;

    private String status;

    private LocalDateTime validFrom;

    @NotNull
    private LocalDateTime validUntil;
}
