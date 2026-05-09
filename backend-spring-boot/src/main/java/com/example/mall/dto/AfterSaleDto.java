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
public class AfterSaleDto {
    private Long id;
    private String orderId;
    private Long userId;
    private Long storeId;
    private String type; // REFUND, RETURN
    private String status; // PENDING, APPROVED, REJECTED, COMPLETED
    private String reason;
    private BigDecimal amount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
