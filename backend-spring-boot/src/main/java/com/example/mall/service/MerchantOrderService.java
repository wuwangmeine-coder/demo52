package com.example.mall.service;

import com.example.mall.dto.ApiResponse;
import com.example.mall.dto.MerchantOrderDto;
import com.example.mall.entity.*;
import com.example.mall.repository.OrderRepository;
import com.example.mall.repository.StoreRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MerchantOrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private StoreRepository storeRepository;

    public ApiResponse<List<MerchantOrderDto>> getMerchantOrders(Long userId, String status) {
        Store store = getStoreByMerchant(userId);
        List<Order> orders;
        if (status != null && !status.isEmpty()) {
            orders = orderRepository.findByStoreIdAndStatus(store.getId(), OrderStatus.valueOf(status));
        } else {
            orders = orderRepository.findByStoreId(store.getId());
        }
        List<MerchantOrderDto> dtos = orders.stream().map(this::convertToDto).collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    public ApiResponse<MerchantOrderDto> getMerchantOrderById(Long userId, String orderId) {
        Store store = getStoreByMerchant(userId);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        if (!order.getStore().getId().equals(store.getId())) {
            throw new RuntimeException("Access denied to order");
        }
        return ApiResponse.success(convertToDto(order));
    }

    @Transactional
    public ApiResponse<MerchantOrderDto> shipOrder(Long userId, String orderId, String tracking) {
        Store store = getStoreByMerchant(userId);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        if (!order.getStore().getId().equals(store.getId())) {
            throw new RuntimeException("Access denied to order");
        }
        if (order.getStatus() != OrderStatus.PAID && order.getStatus() != OrderStatus.PROCESSING) {
            throw new RuntimeException("Order cannot be shipped in current status: " + order.getStatus());
        }
        order.setStatus(OrderStatus.SHIPPED);
        order = orderRepository.save(order);
        return ApiResponse.success(convertToDto(order));
    }

    @Transactional
    public ApiResponse<MerchantOrderDto> updateOrderStatus(Long userId, String orderId, String status) {
        Store store = getStoreByMerchant(userId);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        if (!order.getStore().getId().equals(store.getId())) {
            throw new RuntimeException("Access denied to order");
        }
        order.setStatus(OrderStatus.valueOf(status));
        order = orderRepository.save(order);
        return ApiResponse.success(convertToDto(order));
    }

    private Store getStoreByMerchant(Long userId) {
        return storeRepository.findFirstByMerchantIdOrderByCreatedAtDesc(userId)
                .orElseThrow(() -> new RuntimeException("Store not found for merchant"));
    }

    private MerchantOrderDto convertToDto(Order order) {
        List<MerchantOrderDto.OrderItemDto> itemDtos = order.getItems() != null
                ? order.getItems().stream().map(item -> MerchantOrderDto.OrderItemDto.builder()
                        .id(item.getId())
                        .skuId(item.getSku().getId())
                        .skuCode(item.getSku().getSkuCode())
                        .name(item.getName())
                        .quantity(item.getQuantity())
                        .unitPrice(item.getUnitPrice())
                        .build()).collect(Collectors.toList())
                : null;

        return MerchantOrderDto.builder()
                .id(order.getId())
                .status(order.getStatus().name())
                .paymentStatus(order.getPaymentStatus().name())
                .totalAmount(order.getTotalAmount())
                .subtotal(order.getSubtotal())
                .shippingAmount(order.getShippingAmount())
                .taxAmount(order.getTaxAmount())
                .discountAmount(order.getDiscountAmount())
                .shippingAddress(order.getShippingAddress())
                .notes(order.getNotes())
                .orderDate(order.getOrderDate())
                .updatedAt(order.getUpdatedAt())
                .userId(order.getUser().getId())
                .userEmail(order.getUser().getEmail())
                .storeId(order.getStore().getId())
                .items(itemDtos)
                .build();
    }
}
