package com.example.mall.controller;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.MerchantNotificationDto;
import com.example.mall.entity.MerchantNotification;
import com.example.mall.repository.MerchantNotificationRepository;
import com.example.mall.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/merchant/notifications")
@PreAuthorize("hasRole('MERCHANT')")
public class MerchantNotificationController {

    @Autowired
    private MerchantNotificationRepository merchantNotificationRepository;

    @Autowired
    private UserRepository userRepository;

    private Long getCurrentMerchantId() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Current merchant not found"))
                .getId();
    }

    @GetMapping
    public ApiResponse<List<MerchantNotificationDto>> getNotifications() {
        Long merchantId = getCurrentMerchantId();
        List<MerchantNotification> notifications = merchantNotificationRepository.findByMerchantIdOrderByCreatedAtDesc(merchantId);
        List<MerchantNotificationDto> result = notifications.stream()
                .map(this::toDto)
                .collect(Collectors.toList());
        return ApiResponse.success(result);
    }

    @GetMapping("/unread-count")
    public ApiResponse<Map<String, Long>> getUnreadCount() {
        Long merchantId = getCurrentMerchantId();
        long unreadCount = merchantNotificationRepository.countByMerchantIdAndIsReadFalse(merchantId);
        Map<String, Long> result = new HashMap<>();
        result.put("unreadCount", unreadCount);
        return ApiResponse.success(result);
    }

    @PutMapping("/{id}/read")
    public ApiResponse<Void> markAsRead(@PathVariable Long id) {
        Long merchantId = getCurrentMerchantId();
        MerchantNotification notification = merchantNotificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        
        if (!notification.getMerchant().getId().equals(merchantId)) {
            throw new RuntimeException("Access denied");
        }
        
        notification.setIsRead(true);
        merchantNotificationRepository.save(notification);
        
        return ApiResponse.success(null);
    }

    @PutMapping("/read-all")
    public ApiResponse<Map<String, Integer>> markAllAsRead() {
        Long merchantId = getCurrentMerchantId();
        List<MerchantNotification> unreadNotifications = merchantNotificationRepository
                .findByMerchantIdAndIsReadFalseOrderByCreatedAtDesc(merchantId);

        unreadNotifications = unreadNotifications.stream()
                .peek(notification -> notification.setIsRead(true))
                .collect(Collectors.toList());

        if (!unreadNotifications.isEmpty()) {
            merchantNotificationRepository.saveAll(unreadNotifications);
        }

        Map<String, Integer> result = new HashMap<>();
        result.put("updatedCount", unreadNotifications.size());
        return ApiResponse.success(result);
    }

    private MerchantNotificationDto toDto(MerchantNotification notification) {
        return MerchantNotificationDto.builder()
                .id(notification.getId())
                .productName(notification.getProductName())
                .productImage(notification.getProductImage())
                .type(notification.getType())
                .isRead(notification.getIsRead())
                .createdAt(notification.getCreatedAt())
                .consumer(MerchantNotificationDto.ConsumerSummaryDto.builder()
                        .id(notification.getConsumer() != null ? notification.getConsumer().getId() : null)
                        .nickname(notification.getConsumer() != null ? notification.getConsumer().getNickname() : null)
                        .avatar(notification.getConsumer() != null ? notification.getConsumer().getAvatar() : null)
                        .build())
                .order(MerchantNotificationDto.OrderSummaryDto.builder()
                        .id(notification.getOrder() != null ? notification.getOrder().getId() : null)
                        .build())
                .build();
    }
}
