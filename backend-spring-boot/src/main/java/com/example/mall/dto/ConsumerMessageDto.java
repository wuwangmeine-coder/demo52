package com.example.mall.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConsumerMessageDto {
    private Long id;
    private String orderId;
    private String content;
    private String sender;
    private Boolean isRead;
    private String type;
    private LocalDateTime createdAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MerchantSummaryDto {
        private Long id;
        private String nickname;
        private String avatar;
        private String storeName;
    }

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
    public static class ConversationDto {
        private MerchantSummaryDto merchant;
        private String lastMessage;
        private LocalDateTime lastMessageAt;
        private int unreadCount;
        private int messageCount;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MerchantConversationDto {
        private ConsumerSummaryDto consumer;
        private String lastMessage;
        private LocalDateTime lastMessageAt;
        private int unreadCount;
        private int messageCount;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderInfoDto {
        private Long id;
        private String orderNumber;
        private List<String> productNames;
        private String productImage;
        private String status;
        private String paymentStatus;
    }
}
