package com.example.mall.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MerchantOrderDto {
    private String id;
    private String status;
    private String paymentStatus;
    private BigDecimal totalAmount;
    private BigDecimal subtotal;
    private BigDecimal shippingAmount;
    private BigDecimal taxAmount;
    private BigDecimal discountAmount;
    private String shippingAddress;
    private String notes;
    private LocalDateTime orderDate;
    private LocalDateTime updatedAt;
    private Long userId;
    private String userEmail;
    private Long storeId;
    private String storeName;
    private List<OrderItemDto> items;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderItemDto {
        private Long id;
        private Long skuId;
        private String skuCode;
        private String name;
        private String image;
        private Integer quantity;
        private BigDecimal unitPrice;
    }
}
