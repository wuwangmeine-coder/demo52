package com.example.mall.controller;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.ConsumerMessageDto;
import com.example.mall.entity.ConsumerMessage;
import com.example.mall.entity.MerchantNotification;
import com.example.mall.entity.Order;
import com.example.mall.entity.User;
import com.example.mall.repository.ConsumerMessageRepository;
import com.example.mall.repository.MerchantNotificationRepository;
import com.example.mall.repository.OrderRepository;
import com.example.mall.repository.StoreRepository;
import com.example.mall.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class ConsumerMessageController {

    @Autowired
    private ConsumerMessageRepository consumerMessageRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private StoreRepository storeRepository;

    @Autowired
    private MerchantNotificationRepository merchantNotificationRepository;

    private Long getCurrentConsumerId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Current consumer not found"))
                .getId();
    }

    private Long getCurrentMerchantId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Current merchant not found"))
                .getId();
    }

    @GetMapping("/consumer/messages/conversations")
    @PreAuthorize("hasRole('CONSUMER')")
    public ApiResponse<List<ConsumerMessageDto.ConversationDto>> getConversations() {
        Long consumerId = getCurrentConsumerId();

        List<User> merchants = consumerMessageRepository.findMerchantsByConsumerId(consumerId);

        List<ConsumerMessageDto.ConversationDto> conversations = merchants.stream()
                .map(merchant -> {
                    List<ConsumerMessage> messages = consumerMessageRepository
                            .findByConsumerIdAndMerchantIdOrderByCreatedAtAsc(consumerId, merchant.getId());

                    ConsumerMessage lastMessage = messages.stream()
                            .max(Comparator.comparing(ConsumerMessage::getCreatedAt))
                            .orElse(null);

                    long unreadCount = consumerMessageRepository
                            .countByConsumerIdAndMerchantIdAndIsReadFalse(consumerId, merchant.getId());

                    String storeName = storeRepository.findAll().stream()
                            .filter(store -> store.getMerchant() != null && store.getMerchant().getId().equals(merchant.getId()))
                            .map(store -> store.getName())
                            .findFirst()
                            .orElse("Store");

                    return ConsumerMessageDto.ConversationDto.builder()
                            .merchant(ConsumerMessageDto.MerchantSummaryDto.builder()
                                    .id(merchant.getId())
                                    .nickname(merchant.getNickname())
                                    .avatar(merchant.getAvatar())
                                    .storeName(storeName)
                                    .build())
                            .lastMessage(lastMessage != null ? lastMessage.getContent() : "")
                            .lastMessageAt(lastMessage != null ? lastMessage.getCreatedAt() : LocalDateTime.now())
                            .unreadCount((int) unreadCount)
                            .messageCount(messages.size())
                            .build();
                })
                .sorted((a, b) -> b.getLastMessageAt().compareTo(a.getLastMessageAt()))
                .collect(Collectors.toList());

        return ApiResponse.success(conversations);
    }

    @GetMapping("/consumer/messages/merchant/{merchantId}")
    @PreAuthorize("hasRole('CONSUMER')")
    public ApiResponse<List<ConsumerMessageDto>> getMessagesWithMerchant(@PathVariable Long merchantId) {
        Long consumerId = getCurrentConsumerId();

        List<ConsumerMessage> messages = consumerMessageRepository
                .findByConsumerIdAndMerchantIdOrderByCreatedAtAsc(consumerId, merchantId);

        List<ConsumerMessageDto> result = messages.stream()
                .map(this::toDto)
                .collect(Collectors.toList());

        return ApiResponse.success(result);
    }

    @PostMapping("/consumer/messages/merchant/{merchantId}")
    @PreAuthorize("hasRole('CONSUMER')")
    public ApiResponse<ConsumerMessageDto> sendMessageFromConsumer(
            @PathVariable Long merchantId,
            @RequestBody Map<String, String> request) {

        Long consumerId = getCurrentConsumerId();
        String content = request.get("content");
        String type = request.getOrDefault("type", "text");
        String orderId = null;

        if (request.containsKey("orderId") && request.get("orderId") != null && !request.get("orderId").isEmpty()) {
            orderId = request.get("orderId").trim();
            if (orderId.equals("null") || orderId.equals("undefined")) {
                orderId = null;
            }
        }

        System.out.println("=== Consumer Sending Message ===");
        System.out.println("Consumer ID: " + consumerId);
        System.out.println("Merchant ID: " + merchantId);
        System.out.println("Order ID: " + orderId);
        System.out.println("Content: " + content);

        User merchant = userRepository.findById(merchantId)
                .orElseThrow(() -> new RuntimeException("Merchant not found with ID: " + merchantId));

        User consumer = userRepository.findById(consumerId)
                .orElseThrow(() -> new RuntimeException("Consumer not found with ID: " + consumerId));

        Order order = null;
        if (orderId != null && !orderId.isEmpty()) {
            try {
                order = orderRepository.findById(orderId).orElse(null);
                if (order == null) {
                    System.out.println("Warning: Order not found with ID: " + orderId + ". Will save message without order.");
                }
            } catch (Exception e) {
                System.out.println("Error finding order: " + e.getMessage());
                order = null;
            }
        }

        try {
            ConsumerMessage message = ConsumerMessage.builder()
                    .consumer(consumer)
                    .merchant(merchant)
                    .order(order)
                    .content(content)
                    .sender("consumer")
                    .type(type)
                    .isRead(false)
                    .build();

            message = consumerMessageRepository.save(message);
            System.out.println("Message saved successfully with ID: " + message.getId());

            try {
                createMerchantNotification(consumer, merchant, orderId, content);
            } catch (Exception notificationError) {
                System.err.println("Failed to create merchant notification: " + notificationError.getMessage());
                notificationError.printStackTrace();
            }

            return ApiResponse.success(toDto(message));
        } catch (Exception e) {
            System.err.println("Failed to save message: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Failed to send message: " + e.getMessage(), e);
        }
    }

    @PutMapping("/consumer/messages/{messageId}/read")
    @PreAuthorize("hasRole('CONSUMER')")
    public ApiResponse<Void> markAsRead(@PathVariable Long messageId) {
        Long consumerId = getCurrentConsumerId();

        ConsumerMessage message = consumerMessageRepository.findById(messageId)
                .orElseThrow(() -> new RuntimeException("Message not found"));

        if (!message.getConsumer().getId().equals(consumerId)) {
            throw new RuntimeException("Access denied");
        }

        message.setIsRead(true);
        consumerMessageRepository.save(message);

        return ApiResponse.success(null);
    }

    @PutMapping("/consumer/messages/merchant/{merchantId}/read-all")
    @PreAuthorize("hasRole('CONSUMER')")
    public ApiResponse<Map<String, Integer>> markAllAsRead(@PathVariable Long merchantId) {
        Long consumerId = getCurrentConsumerId();

        List<ConsumerMessage> unreadMessages = consumerMessageRepository
                .findByConsumerIdAndMerchantIdAndIsReadFalseOrderByCreatedAtDesc(consumerId, merchantId);

        unreadMessages.forEach(msg -> msg.setIsRead(true));

        if (!unreadMessages.isEmpty()) {
            consumerMessageRepository.saveAll(unreadMessages);
        }

        Map<String, Integer> result = new HashMap<>();
        result.put("updatedCount", unreadMessages.size());
        return ApiResponse.success(result);
    }

    @GetMapping("/consumer/messages/unread-count")
    @PreAuthorize("hasRole('CONSUMER')")
    public ApiResponse<Map<String, Long>> getTotalUnreadCount() {
        Long consumerId = getCurrentConsumerId();

        List<User> merchants = consumerMessageRepository.findMerchantsByConsumerId(consumerId);

        long totalUnread = merchants.stream()
                .mapToLong(merchant -> consumerMessageRepository
                        .countByConsumerIdAndMerchantIdAndIsReadFalse(consumerId, merchant.getId()))
                .sum();

        Map<String, Long> result = new HashMap<>();
        result.put("unreadCount", totalUnread);
        return ApiResponse.success(result);
    }

    // ========== 商家端 API ==========

    @PostMapping("/merchant/messages/consumer/{consumerId}")
    @PreAuthorize("hasRole('MERCHANT')")
    public ApiResponse<ConsumerMessageDto> sendMessageFromMerchant(
            @PathVariable Long consumerId,
            @RequestBody Map<String, String> request) {

        Long merchantId = getCurrentMerchantId();
        String content = request.get("content");
        String type = request.getOrDefault("type", "text");
        String orderId = null;

        if (request.containsKey("orderId") && request.get("orderId") != null && !request.get("orderId").isEmpty()) {
            orderId = request.get("orderId");
        }

        User merchant = userRepository.findById(merchantId)
                .orElseThrow(() -> new RuntimeException("Merchant not found"));

        User consumer = userRepository.findById(consumerId)
                .orElseThrow(() -> new RuntimeException("Consumer not found"));

        Order order = null;
        if (orderId != null) {
            order = orderRepository.findById(orderId).orElse(null);
        }

        ConsumerMessage message = ConsumerMessage.builder()
                .consumer(consumer)
                .merchant(merchant)
                .order(order)
                .content(content)
                .sender("merchant")
                .type(type)
                .isRead(false)
                .build();

        message = consumerMessageRepository.save(message);

        return ApiResponse.success(toDto(message));
    }

    @GetMapping("/merchant/messages/conversations")
    @PreAuthorize("hasRole('MERCHANT')")
    public ApiResponse<List<ConsumerMessageDto.MerchantConversationDto>> getMerchantConversations() {
        Long merchantId = getCurrentMerchantId();

        List<User> consumers = consumerMessageRepository.findConsumersByMerchantId(merchantId);

        List<ConsumerMessageDto.MerchantConversationDto> conversations = consumers.stream()
                .map(consumer -> {
                    List<ConsumerMessage> messages = consumerMessageRepository
                            .findByConsumerIdAndMerchantIdOrderByCreatedAtAsc(consumer.getId(), merchantId);

                    ConsumerMessage lastMessage = messages.stream()
                            .max(Comparator.comparing(ConsumerMessage::getCreatedAt))
                            .orElse(null);

                    long unreadCount = consumerMessageRepository
                            .countByConsumerIdAndMerchantIdAndIsReadFalse(consumer.getId(), merchantId);

                    return ConsumerMessageDto.MerchantConversationDto.builder()
                            .consumer(ConsumerMessageDto.ConsumerSummaryDto.builder()
                                    .id(consumer.getId())
                                    .nickname(consumer.getNickname())
                                    .avatar(consumer.getAvatar())
                                    .build())
                            .lastMessage(lastMessage != null ? lastMessage.getContent() : "")
                            .lastMessageAt(lastMessage != null ? lastMessage.getCreatedAt() : LocalDateTime.now())
                            .unreadCount((int) unreadCount)
                            .messageCount(messages.size())
                            .build();
                })
                .sorted((a, b) -> b.getLastMessageAt().compareTo(a.getLastMessageAt()))
                .collect(Collectors.toList());

        return ApiResponse.success(conversations);
    }

    @GetMapping("/merchant/messages/consumer/{consumerId}")
    @PreAuthorize("hasRole('MERCHANT')")
    public ApiResponse<List<ConsumerMessageDto>> getMessagesWithConsumer(@PathVariable Long consumerId) {
        Long merchantId = getCurrentMerchantId();

        List<ConsumerMessage> messages = consumerMessageRepository
                .findByConsumerIdAndMerchantIdOrderByCreatedAtAsc(consumerId, merchantId);

        List<ConsumerMessageDto> result = messages.stream()
                .map(this::toDto)
                .collect(Collectors.toList());

        return ApiResponse.success(result);
    }

    private void createMerchantNotification(User consumer, User merchant, String orderId, String content) {
        Order order = null;
        if (orderId != null) {
            order = orderRepository.findById(orderId).orElse(null);
        }

        if (order == null) {
            System.out.println("Skipping merchant notification because no valid order is attached to the message.");
            return;
        }

        MerchantNotification notification = MerchantNotification.builder()
                .merchant(merchant)
                .consumer(consumer)
                .order(order)
                .productName(order != null ?
                        order.getItems().stream()
                                .map(item -> item.getName())
                                .collect(Collectors.joining(", ")) :
                        "General Message")
                .productImage(order != null && !order.getItems().isEmpty() ?
                        order.getItems().get(0).getImage() : null)
                .type("CONSUMER_MESSAGE")
                .isRead(false)
                .build();

        merchantNotificationRepository.save(notification);
    }

    private ConsumerMessageDto toDto(ConsumerMessage message) {
        return ConsumerMessageDto.builder()
                .id(message.getId())
                .orderId(message.getOrder() != null ? message.getOrder().getId() : null)
                .content(message.getContent())
                .sender(message.getSender())
                .isRead(message.getIsRead())
                .type(message.getType())
                .createdAt(message.getCreatedAt())
                .build();
    }
}
