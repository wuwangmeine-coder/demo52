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
public class MerchantNotificationDto {
    private Long id;
    private String productName;
    private String productImage;
    private String type;
    private Boolean isRead;
    private LocalDateTime createdAt;
    private ConsumerSummaryDto consumer;
    private OrderSummaryDto order;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ConsumerSummaryDto {
        private Long id;
        private String nickname;
        private String avatar;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderSummaryDto {
        private String id;
    }
}
